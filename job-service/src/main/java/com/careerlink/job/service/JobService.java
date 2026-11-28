package com.careerlink.job.service;

import com.careerlink.job.dto.JobRequest;
import com.careerlink.job.dto.JobResponse;
import com.careerlink.job.entity.Job;
import com.careerlink.job.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Transactional
    public JobResponse createJob(Long recruiterId, JobRequest request) {
        Job job = Job.builder()
                .title(request.getTitle())
                .company(request.getCompany())
                .location(request.getLocation())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .salaryRange(request.getSalaryRange())
                .postedBy(recruiterId)
                .build();

        job = jobRepository.save(job);
        return toResponse(job);
    }

    public List<JobResponse> getAllJobs() {
        return jobRepository.findAll().stream()
                .filter(job -> job.getActive())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public JobResponse getJobById(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));
        return toResponse(job);
    }

    public boolean jobExists(Long jobId) {
        return jobRepository.existsById(jobId);
    }

    public List<JobResponse> getJobsByRecruiter(Long recruiterId) {
        return jobRepository.findByPostedBy(recruiterId).stream()
                .filter(job -> job.getActive())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<JobResponse> searchJobs(String keyword) {
        return jobRepository.searchJobs(keyword).stream()
                .filter(job -> job.getActive())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public JobResponse updateJob(Long jobId, Long recruiterId, JobRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new RuntimeException("You are not authorized to update this job");
        }

        job.setTitle(request.getTitle());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setSalaryRange(request.getSalaryRange());

        job = jobRepository.save(job);
        return toResponse(job);
    }

    @Transactional
    public JobResponse setAcceptingApplications(Long jobId, Long recruiterId, boolean accepting) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new RuntimeException("You are not authorized to update this job");
        }

        job.setAcceptingApplications(accepting);
        job = jobRepository.save(job);
        return toResponse(job);
    }

    @Transactional
    public void deleteJob(Long jobId, Long recruiterId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new RuntimeException("You are not authorized to delete this job");
        }

        // Soft delete: keep the row so existing applicants can still see their
        // application status and the recruiter details, but remove it from listings.
        job.setActive(false);
        job.setAcceptingApplications(false);
        jobRepository.save(job);
    }

    public Job getJobEntity(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));
    }

    private JobResponse toResponse(Job job) {
        return JobResponse.builder()
                .jobId(job.getJobId())
                .title(job.getTitle())
                .company(job.getCompany())
                .location(job.getLocation())
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .salaryRange(job.getSalaryRange())
                .postedBy(job.getPostedBy())
                .acceptingApplications(job.getAcceptingApplications())
                .active(job.getActive())
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
