package com.careerlink.job.service;

import com.careerlink.job.dto.JobRequest;
import com.careerlink.job.dto.JobResponse;
import com.careerlink.job.entity.Job;
import com.careerlink.job.repository.JobRepository;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @InjectMocks
    private JobService jobService;

    private Job job;
    private JobRequest jobRequest;

    @BeforeEach
    void setUp() {
        job = Job.builder()
                .jobId(1L)
                .title("Senior Java Developer")
                .company("Tech Corp")
                .location("New York")
                .description("Great job")
                .requirements("5+ years")
                .salaryRange("$100k-$150k")
                .postedBy(10L)
                .createdAt(LocalDateTime.now())
                .build();

        jobRequest = JobRequest.builder()
                .title("Senior Java Developer")
                .company("Tech Corp")
                .location("New York")
                .description("Great job")
                .requirements("5+ years")
                .salaryRange("$100k-$150k")
                .build();
    }

    @Test
    @DisplayName("Create job - Success")
    void createJob_Success() {
        when(jobRepository.save(any(Job.class))).thenReturn(job);

        JobResponse response = jobService.createJob(10L, jobRequest);

        assertNotNull(response);
        assertEquals("Senior Java Developer", response.getTitle());
        assertEquals("Tech Corp", response.getCompany());
        assertEquals(10L, response.getPostedBy());
        verify(jobRepository, times(1)).save(any(Job.class));
    }

    @Test
    @DisplayName("Get job by id - Success")
    void getJobById_Success() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        JobResponse response = jobService.getJobById(1L);
        assertEquals(1L, response.getJobId());
        assertEquals("Senior Java Developer", response.getTitle());
    }

    @Test
    @DisplayName("Get job by id - Not found")
    void getJobById_NotFound() {
        when(jobRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> jobService.getJobById(99L));
    }

    @Test
    @DisplayName("Job exists - returns correct boolean")
    void jobExists() {
        when(jobRepository.existsById(1L)).thenReturn(true);
        when(jobRepository.existsById(99L)).thenReturn(false);
        assertTrue(jobService.jobExists(1L));
        assertFalse(jobService.jobExists(99L));
    }

    @Test
    @DisplayName("Get all jobs - returns list")
    void getAllJobs() {
        when(jobRepository.findAll()).thenReturn(List.of(job));
        List<JobResponse> list = jobService.getAllJobs();
        assertEquals(1, list.size());
    }

    @Test
    @DisplayName("Get jobs by recruiter")
    void getJobsByRecruiter() {
        when(jobRepository.findByPostedBy(10L)).thenReturn(List.of(job));
        List<JobResponse> list = jobService.getJobsByRecruiter(10L);
        assertEquals(1, list.size());
        assertEquals(10L, list.get(0).getPostedBy());
    }

    @Test
    @DisplayName("Update job - Success")
    void updateJob_Success() {
        Job updatedJob = job;
        updatedJob.setTitle("Senior Go Developer");
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        when(jobRepository.save(any(Job.class))).thenReturn(updatedJob);

        JobRequest updateRequest = JobRequest.builder().title("Senior Go Developer")
                .company("Tech Corp").location("New York").build();

        JobResponse response = jobService.updateJob(1L, 10L, updateRequest);
        assertEquals("Senior Go Developer", response.getTitle());
    }

    @Test
    @DisplayName("Update job - Not owner throws exception")
    void updateJob_NotOwner() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> jobService.updateJob(1L, 99L, jobRequest));
        assertEquals("You are not authorized to update this job", exception.getMessage());
        verify(jobRepository, never()).save(any());
    }

    @Test
    @DisplayName("Delete job - soft deletes and keeps the record")
    void deleteJob_Success() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        when(jobRepository.save(any(Job.class))).thenReturn(job);

        assertDoesNotThrow(() -> jobService.deleteJob(1L, 10L));

        assertFalse(job.getActive());
        assertFalse(job.getAcceptingApplications());
        verify(jobRepository, times(1)).save(job);
        verify(jobRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Delete job - Not owner throws exception")
    void deleteJob_NotOwner() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> jobService.deleteJob(1L, 99L));
        assertEquals("You are not authorized to delete this job", exception.getMessage());
    }

    @Test
    @DisplayName("Search jobs by keyword")
    void searchJobs() {
        when(jobRepository.searchJobs("Java")).thenReturn(List.of(job));
        List<JobResponse> list = jobService.searchJobs("Java");
        assertEquals(1, list.size());
    }

    @Test
    @DisplayName("Set accepting applications - Success")
    void setAcceptingApplications_Success() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        when(jobRepository.save(any(Job.class))).thenReturn(job);

        JobResponse response = jobService.setAcceptingApplications(1L, 10L, false);

        assertFalse(response.getAcceptingApplications());
    }

    @Test
    @DisplayName("Set accepting applications - Not owner throws exception")
    void setAcceptingApplications_NotOwner() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> jobService.setAcceptingApplications(1L, 99L, false));
        assertEquals("You are not authorized to update this job", exception.getMessage());
    }
}
