package com.careerlink.job.controller;

import com.careerlink.common.dto.ApiResponse;
import com.careerlink.job.dto.JobRequest;
import com.careerlink.job.dto.JobResponse;
import com.careerlink.job.service.JobService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    @Autowired
    private JobService jobService;

    private Long getAuthenticatedUserId(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("Unauthorized: No valid JWT token");
        }
        return userId;
    }

    private String getAuthenticatedRole(HttpServletRequest request) {
        return (String) request.getAttribute("role");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<JobResponse>> createJob(
            @Valid @RequestBody JobRequest request,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can post jobs"));
        }
        Long recruiterId = getAuthenticatedUserId(httpRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job created successfully", jobService.createJob(recruiterId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobResponse>>> getAllJobs(
            @RequestParam(required = false) String search) {
        List<JobResponse> jobs;
        if (search != null && !search.trim().isEmpty()) {
            jobs = jobService.searchJobs(search);
        } else {
            jobs = jobService.getAllJobs();
        }
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<ApiResponse<JobResponse>> getJobById(@PathVariable Long jobId) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobById(jobId)));
    }

    @GetMapping("/{jobId}/exists")
    public ResponseEntity<ApiResponse<Boolean>> jobExists(@PathVariable Long jobId) {
        return ResponseEntity.ok(ApiResponse.success(jobService.jobExists(jobId)));
    }

    @GetMapping("/recruiter/my")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getMyJobs(HttpServletRequest request) {
        String role = getAuthenticatedRole(request);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can view their posted jobs"));
        }
        Long recruiterId = getAuthenticatedUserId(request);
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobsByRecruiter(recruiterId)));
    }

    @GetMapping("/recruiter/{recruiterId}")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getJobsByRecruiter(
            @PathVariable Long recruiterId,
            HttpServletRequest httpRequest) {
        getAuthenticatedUserId(httpRequest);
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobsByRecruiter(recruiterId)));
    }

    @PutMapping("/{jobId}")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody JobRequest request,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can update jobs"));
        }
        Long recruiterId = getAuthenticatedUserId(httpRequest);
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully",
                jobService.updateJob(jobId, recruiterId, request)));
    }

    @PatchMapping("/{jobId}/accepting-applications")
    public ResponseEntity<ApiResponse<JobResponse>> setAcceptingApplications(
            @PathVariable Long jobId,
            @RequestParam boolean accepting,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can update job listings"));
        }
        Long recruiterId = getAuthenticatedUserId(httpRequest);
        String message = accepting ? "Applications reopened" : "Applications closed";
        return ResponseEntity.ok(ApiResponse.success(message,
                jobService.setAcceptingApplications(jobId, recruiterId, accepting)));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<ApiResponse<?>> deleteJob(
            @PathVariable Long jobId,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can delete jobs"));
        }
        Long recruiterId = getAuthenticatedUserId(httpRequest);
        jobService.deleteJob(jobId, recruiterId);
        return ResponseEntity.ok(ApiResponse.success("Job deleted successfully", null));
    }
}
