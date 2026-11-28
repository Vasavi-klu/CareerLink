package com.careerlink.application.client;

import com.careerlink.application.dto.ApplicantInfo;
import com.careerlink.common.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "profile-service")
public interface ProfileClient {

    @GetMapping("/api/profiles/{userId}/exists")
    ApiResponse<Boolean> profileExists(@PathVariable Long userId);

    @GetMapping("/api/profiles/{userId}")
    ApiResponse<ApplicantInfo> getProfileByUserId(@PathVariable Long userId);
}
