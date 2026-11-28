package com.careerlink.application.client;

import com.careerlink.application.dto.ApplicantInfo;
import com.careerlink.application.dto.JobInfo;
import com.careerlink.common.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "job-service")
public interface JobClient {

    @GetMapping("/api/jobs/{jobId}/exists")
    ApiResponse<Boolean> jobExists(@PathVariable Long jobId);

    @GetMapping("/api/jobs/{jobId}")
    ApiResponse<JobInfo> getJobById(@PathVariable Long jobId);
}
