package com.careerlink.application.service;

import com.careerlink.application.client.JobClient;
import com.careerlink.application.client.ProfileClient;
import com.careerlink.application.dto.ApplicantInfo;
import com.careerlink.application.dto.ApplyRequest;
import com.careerlink.application.dto.ApplicationResponse;
import com.careerlink.application.dto.JobInfo;
import com.careerlink.application.entity.Application;
import com.careerlink.application.entity.ApplicationStatus;
import com.careerlink.application.repository.ApplicationRepository;
import com.careerlink.common.dto.ApiResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private JobClient jobClient;

    @Mock
    private ProfileClient profileClient;

    @InjectMocks
    private ApplicationService applicationService;

    private Application application;
    private ApplyRequest applyRequest;

    @BeforeEach
    void setUp() {
        application = Application.builder()
                .applicationId(1L)
                .jobId(100L)
                .userId(1L)
                .status(ApplicationStatus.APPLIED)
                .coverLetter("I am very interested!")
                .appliedAt(LocalDateTime.now())
                .build();

        applyRequest = ApplyRequest.builder()
                .jobId(100L)
                .coverLetter("I am very interested!")
                .build();
    }

    @Test
    @DisplayName("Get application by id - Success")
    void getApplicationById_Success() {
        JobInfo jobInfo = JobInfo.builder()
                .jobId(100L)
                .title("Java Dev")
                .company("Tech")
                .location("NYC")
                .postedBy(10L)
                .createdAt(LocalDateTime.now())
                .build();
        ApplicantInfo applicantInfo = ApplicantInfo.builder()
                .userId(1L)
                .name("John")
                .title("Software Engineer")
                .skills(List.of("Java"))
                .experience("5y")
                .build();

        when(applicationRepository.findById(1L)).thenReturn(Optional.of(application));
        when(jobClient.getJobById(100L)).thenReturn(ApiResponse.success(jobInfo));
        when(profileClient.getProfileByUserId(1L)).thenReturn(ApiResponse.success(applicantInfo));

        ApplicationResponse response = applicationService.getApplicationById(1L);
        assertEquals(1L, response.getApplicationId());
        assertEquals("APPLIED", response.getStatus());
        assertNotNull(response.getJob());
        assertNotNull(response.getApplicant());
    }

    @Test
    @DisplayName("Get application by id - Not found")
    void getApplicationById_NotFound() {
        when(applicationRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> applicationService.getApplicationById(99L));
    }

    @Test
    @DisplayName("Get my applications")
    void getMyApplications() {
        when(applicationRepository.findByUserId(1L)).thenReturn(List.of(application));
        List<ApplicationResponse> list = applicationService.getMyApplications(1L);
        assertEquals(1, list.size());
        assertEquals(100L, list.get(0).getJobId());
    }

    @Test
    @DisplayName("Get applications by job")
    void getApplicationsByJob() {
        when(applicationRepository.findByJobId(100L)).thenReturn(List.of(application));
        List<ApplicationResponse> list = applicationService.getApplicationsByJob(100L);
        assertEquals(1, list.size());
    }

    @Test
    @DisplayName("Get applications by job and status")
    void getApplicationsByJobAndStatus() {
        when(applicationRepository.findByJobIdAndStatus(100L, ApplicationStatus.APPLIED))
                .thenReturn(List.of(application));
        List<ApplicationResponse> list = applicationService
                .getApplicationsByJobAndStatus(100L, "APPLIED");
        assertEquals(1, list.size());
        assertEquals("APPLIED", list.get(0).getStatus());
    }

    @Test
    @DisplayName("Apply for job - duplicate application throws exception")
    void applyForJob_DuplicateApplication() {
        when(applicationRepository.existsByJobIdAndUserId(100L, 1L)).thenReturn(true);
        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> applicationService.applyForJob(1L, applyRequest));
        assertEquals("You have already applied for this job", ex.getMessage());
    }

    @Test
    @DisplayName("Apply for job - profile does not exist throws exception")
    void applyForJob_NoProfile() {
        when(applicationRepository.existsByJobIdAndUserId(anyLong(), anyLong())).thenReturn(false);
        when(jobClient.getJobById(100L)).thenReturn(ApiResponse.success(openJob()));
        when(profileClient.profileExists(1L)).thenReturn(ApiResponse.success(false));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> applicationService.applyForJob(1L, applyRequest));
        assertTrue(ex.getMessage().contains("create your profile"));
    }

    @Test
    @DisplayName("Apply for job - job not accepting applications throws exception")
    void applyForJob_JobClosed() {
        JobInfo closedJob = JobInfo.builder()
                .jobId(100L)
                .title("Java Dev")
                .company("Tech")
                .location("NYC")
                .postedBy(10L)
                .acceptingApplications(false)
                .createdAt(LocalDateTime.now())
                .build();

        when(applicationRepository.existsByJobIdAndUserId(anyLong(), anyLong())).thenReturn(false);
        when(jobClient.getJobById(100L)).thenReturn(ApiResponse.success(closedJob));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> applicationService.applyForJob(1L, applyRequest));
        assertTrue(ex.getMessage().contains("no longer accepting applications"));
    }

    private JobInfo openJob() {
        return JobInfo.builder()
                .jobId(100L)
                .title("Java Dev")
                .company("Tech")
                .location("NYC")
                .postedBy(10L)
                .acceptingApplications(true)
                .createdAt(LocalDateTime.now())
                .build();
    }
}
