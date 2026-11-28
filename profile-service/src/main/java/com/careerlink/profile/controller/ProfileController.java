package com.careerlink.profile.controller;

import com.careerlink.common.dto.ApiResponse;
import com.careerlink.profile.dto.ProfileRequest;
import com.careerlink.profile.dto.ProfileResponse;
import com.careerlink.profile.entity.Profile;
import com.careerlink.profile.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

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
    public ResponseEntity<ApiResponse<ProfileResponse>> createOrUpdateMyProfile(
            @Valid @RequestBody ProfileRequest request,
            HttpServletRequest httpRequest) {
        Long userId = getAuthenticatedUserId(httpRequest);
        return ResponseEntity.ok(ApiResponse.success("Profile saved successfully",
                profileService.createOrUpdateProfile(userId, request)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<ProfileResponse>> getMyProfile(HttpServletRequest request) {
        Long userId = getAuthenticatedUserId(request);
        return ResponseEntity.ok(ApiResponse.success(profileService.getProfileByUserId(userId)));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<ProfileResponse>> getProfileByUserId(
            @PathVariable Long userId,
            HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        Long currentUserId = getAuthenticatedUserId(httpRequest);

        if (!"RECRUITER".equals(role) && !userId.equals(currentUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("You are not authorized to view this profile"));
        }
        return ResponseEntity.ok(ApiResponse.success(profileService.getProfileByUserId(userId)));
    }

    @GetMapping("/{userId}/exists")
    public ResponseEntity<ApiResponse<Boolean>> profileExists(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(profileService.profileExists(userId)));
    }

    /**
     * Public contact lookup, available to any authenticated user. Lets an applicant see
     * the recruiter's name/title (e.g. after a listing is removed) without exposing resume data.
     */
    @GetMapping("/{userId}/public")
    public ResponseEntity<ApiResponse<ProfileResponse>> getPublicProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getPublicProfile(userId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProfileResponse>>> getAllProfiles(HttpServletRequest request) {
        String role = getAuthenticatedRole(request);
        if (!"RECRUITER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Only recruiters can view all profiles"));
        }
        return ResponseEntity.ok(ApiResponse.success(profileService.getAllProfiles()));
    }

    @PostMapping("/resume")
    public ResponseEntity<ApiResponse<ProfileResponse>> uploadResume(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {
        Long userId = getAuthenticatedUserId(request);
        try {
            return ResponseEntity.ok(ApiResponse.success("Resume uploaded successfully",
                    profileService.uploadResume(userId, file)));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload resume: " + e.getMessage()));
        }
    }

    @GetMapping("/resume/{userId}")
    public ResponseEntity<Resource> downloadResume(@PathVariable Long userId, HttpServletRequest httpRequest) {
        String role = getAuthenticatedRole(httpRequest);
        Long currentUserId = getAuthenticatedUserId(httpRequest);

        if (!"RECRUITER".equals(role) && !userId.equals(currentUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Profile profile = profileService.getProfileEntity(userId);
        if (profile.getResumeData() == null) {
            return ResponseEntity.notFound().build();
        }

        ByteArrayResource resource = new ByteArrayResource(profile.getResumeData());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        profile.getResumeContentType() != null ? profile.getResumeContentType() : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + (profile.getResumeFilename() != null ? profile.getResumeFilename() : "resume") + "\"")
                .contentLength(profile.getResumeData().length)
                .body(resource);
    }
}
