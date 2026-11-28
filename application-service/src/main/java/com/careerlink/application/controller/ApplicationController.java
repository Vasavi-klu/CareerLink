package com.careerlink.application.controller;

import com.careerlink.application.dto.ApplyRequest;
import com.careerlink.application.dto.ApplicationResponse;
import com.careerlink.application.dto.UpdateStatusRequest;
import com.careerlink.application.service.ApplicationService;
import com.careerlink.common.dto.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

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
    public ResponseEntity<ApiResponse<ApplicationResponse>> applyForJob(
            @Valid @RequestBody ApplyRequest request,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"JOB_SEEKER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only job seekers can apply for jobs"));
        }
        Long userId = getAuthenticatedUserId(httpRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application submitted successfully",
                        applicationService.applyForJob(userId, request)));
    }

    @GetMapping({"/me", "/my"})
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications(HttpServletRequest request) {
        String role = getAuthenticatedRole(request);
        if (!"JOB_SEEKER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only job seekers can view their applications"));
        }
        Long userId = getAuthenticatedUserId(request);
        return ResponseEntity.ok(ApiResponse.success(applicationService.getMyApplications(userId)));
    }

    @GetMapping("/{applicationId}")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationById(
            @PathVariable Long applicationId,
            HttpServletRequest httpRequest) {
        getAuthenticatedUserId(httpRequest);
        return ResponseEntity.ok(ApiResponse.success(applicationService.getApplicationById(applicationId)));
    }

    @GetMapping({"/job/{jobId}", "/by-job/{jobId}"})
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsByJob(
            @PathVariable Long jobId,
            @RequestParam(required = false) String status,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can view job applicants"));
        }
        List<ApplicationResponse> apps;
        if (status != null && !status.trim().isEmpty()) {
            apps = applicationService.getApplicationsByJobAndStatus(jobId, status);
        } else {
            apps = applicationService.getApplicationsByJob(jobId);
        }
        return ResponseEntity.ok(ApiResponse.success(apps));
    }

    @GetMapping({"/by-job/{jobId}/status/{status}", "/job/{jobId}/status/{status}"})
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsByJobAndStatus(
            @PathVariable Long jobId,
            @PathVariable String status,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can view job applicants"));
        }
        return ResponseEntity.ok(ApiResponse.success(applicationService.getApplicationsByJobAndStatus(jobId, status)));
    }

    @GetMapping({"/by-jobs", "/jobs"})
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsByJobs(
            @RequestParam String jobIds,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can view applicants across jobs"));
        }
        List<Long> ids = java.util.Arrays.stream(jobIds.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::parseLong)
                .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(applicationService.getApplicationsByJobs(ids)));
    }

    @PutMapping("/{applicationId}/status")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateApplicationStatus(
            @PathVariable Long applicationId,
            @Valid @RequestBody UpdateStatusRequest request,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can update application status"));
        }
        Long recruiterId = getAuthenticatedUserId(httpRequest);
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully",
                applicationService.updateApplicationStatus(applicationId, recruiterId, request.getStatus())));
    }
}
