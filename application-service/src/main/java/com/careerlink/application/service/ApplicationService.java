package com.careerlink.application.service;

import com.careerlink.application.client.JobClient;
import com.careerlink.application.client.ProfileClient;
import com.careerlink.application.dto.*;
import com.careerlink.application.entity.Application;
import com.careerlink.application.entity.ApplicationStatus;
import com.careerlink.application.repository.ApplicationRepository;
import com.careerlink.common.dto.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    private static final Logger log = LoggerFactory.getLogger(ApplicationService.class);

    @Autowired
    private ApplicationRepository applicationRepository;
    @Autowired
    private JobClient jobClient;
    @Autowired
    private ProfileClient profileClient;

    @Transactional
    public ApplicationResponse applyForJob(Long userId, ApplyRequest request) {
        if (applicationRepository.existsByJobIdAndUserId(request.getJobId(), userId)) {
            throw new RuntimeException("You have already applied for this job");
        }

        try {
            ApiResponse<JobInfo> jobResponse = jobClient.getJobById(request.getJobId());
            if (jobResponse == null || !jobResponse.isSuccess() || jobResponse.getData() == null) {
                log.warn("Job validation failed for jobId: {}", request.getJobId());
                throw new RuntimeException("Job not found or invalid");
            }
            if (Boolean.FALSE.equals(jobResponse.getData().getAcceptingApplications())) {
                throw new RuntimeException("This job is no longer accepting applications");
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error checking job existence: {}", e.getMessage());
            throw new RuntimeException("Cannot verify job: " + e.getMessage());
        }

        try {
            ApiResponse<Boolean> profileExistsResponse = profileClient.profileExists(userId);
            if (profileExistsResponse == null || !profileExistsResponse.isSuccess() ||
                    (profileExistsResponse.getData() != null && !profileExistsResponse.getData())) {
                throw new RuntimeException("Please create your profile before applying for jobs");
            }
        } catch (Exception e) {
            log.error("Error checking profile existence: {}", e.getMessage());
            throw new RuntimeException("Cannot verify profile: " + e.getMessage());
        }

        Application application = Application.builder()
                .jobId(request.getJobId())
                .userId(userId)
                .status(ApplicationStatus.APPLIED)
                .coverLetter(request.getCoverLetter())
                .build();

        application = applicationRepository.save(application);
        log.info("Application created: applicationId={}, jobId={}, userId={}",
                application.getApplicationId(), request.getJobId(), userId);
        return toResponse(application, true);
    }

    public ApplicationResponse getApplicationById(Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found with id: " + applicationId));
        return toResponse(application, true);
    }

    public List<ApplicationResponse> getMyApplications(Long userId) {
        // Include job details so the seeker's "My Applications" view can show the
        // job title/company and flag listings the recruiter has removed.
        return applicationRepository.findByUserId(userId).stream()
                .map(app -> toResponse(app, true))
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsByJob(Long jobId) {
        return applicationRepository.findByJobId(jobId).stream()
                .map(app -> toResponse(app, false))
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsByJobAndStatus(Long jobId, String status) {
        ApplicationStatus applicationStatus = ApplicationStatus.valueOf(status.toUpperCase());
        return applicationRepository.findByJobIdAndStatus(jobId, applicationStatus).stream()
                .map(app -> toResponse(app, false))
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsByJobs(List<Long> jobIds) {
        return applicationRepository.findByJobIdIn(jobIds).stream()
                .map(app -> toResponse(app, false))
                .collect(Collectors.toList());
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long applicationId, Long recruiterUserId, String statusStr) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found with id: " + applicationId));

        try {
            ApiResponse<JobInfo> jobResponse = jobClient.getJobById(application.getJobId());
            if (jobResponse == null || !jobResponse.isSuccess() || jobResponse.getData() == null) {
                throw new RuntimeException("Cannot verify job ownership");
            }
            JobInfo jobInfo = jobResponse.getData();
            if (!jobInfo.getPostedBy().equals(recruiterUserId)) {
                throw new RuntimeException("You are not authorized to update applications for this job");
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error verifying job ownership: {}", e.getMessage());
            throw new RuntimeException("Cannot verify job ownership: " + e.getMessage());
        }

        ApplicationStatus newStatus = ApplicationStatus.valueOf(statusStr.toUpperCase());
        application.setStatus(newStatus);
        application = applicationRepository.save(application);
        log.info("Application status updated: applicationId={}, newStatus={}", applicationId, newStatus);
        return toResponse(application, true);
    }

    private ApplicationResponse toResponse(Application application, boolean includeDetails) {
        ApplicationResponse.ApplicationResponseBuilder builder = ApplicationResponse.builder()
                .applicationId(application.getApplicationId())
                .jobId(application.getJobId())
                .userId(application.getUserId())
                .status(application.getStatus().name())
                .coverLetter(application.getCoverLetter())
                .appliedAt(application.getAppliedAt())
                .updatedAt(application.getUpdatedAt());

        if (includeDetails) {
            try {
                ApiResponse<JobInfo> jobResponse = jobClient.getJobById(application.getJobId());
                if (jobResponse != null && jobResponse.isSuccess()) {
                    builder.job(jobResponse.getData());
                }
            } catch (Exception e) {
                log.warn("Could not fetch job details for jobId {}: {}", application.getJobId(), e.getMessage());
            }

            try {
                ApiResponse<ApplicantInfo> profileResponse = profileClient.getProfileByUserId(application.getUserId());
                if (profileResponse != null && profileResponse.isSuccess()) {
                    builder.applicant(profileResponse.getData());
                }
            } catch (Exception e) {
                log.warn("Could not fetch profile details for userId {}: {}", application.getUserId(), e.getMessage());
            }
        }

        return builder.build();
    }
}
