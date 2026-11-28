package com.careerlink.profile.service;

import com.careerlink.profile.dto.ProfileRequest;
import com.careerlink.profile.dto.ProfileResponse;
import com.careerlink.profile.entity.Profile;
import com.careerlink.profile.repository.ProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProfileService {

    @Autowired
    private ProfileRepository profileRepository;

    @Transactional
    public ProfileResponse createOrUpdateProfile(Long userId, ProfileRequest request) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElse(Profile.builder().userId(userId).build());

        profile.setName(request.getName());
        profile.setTitle(request.getTitle());
        profile.setSummary(request.getSummary());
        profile.setSkills(request.getSkillsAsString());
        profile.setExperience(request.getExperience());
        profile.setEducation(request.getEducation());

        profile = profileRepository.save(profile);
        return toResponse(profile);
    }

    public ProfileResponse getProfileByUserId(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user id: " + userId));
        return toResponse(profile);
    }

    /**
     * Public contact lookup: returns only the display name + title for a user, so an
     * applicant can see who to contact about a job without exposing the full profile.
     * Returns null when the user has no profile yet.
     */
    public ProfileResponse getPublicProfile(Long userId) {
        return profileRepository.findByUserId(userId)
                .map(p -> ProfileResponse.builder()
                        .userId(p.getUserId())
                        .name(p.getName())
                        .title(p.getTitle())
                        .build())
                .orElse(null);
    }

    public boolean profileExists(Long userId) {
        return profileRepository.existsByUserId(userId);
    }

    public List<ProfileResponse> getAllProfiles() {
        return profileRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProfileResponse uploadResume(Long userId, MultipartFile file) throws IOException {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user id: " + userId));

        profile.setResumeData(file.getBytes());
        profile.setResumeFilename(file.getOriginalFilename());
        profile.setResumeContentType(file.getContentType());

        profile = profileRepository.save(profile);
        return toResponse(profile);
    }

    public Profile getProfileEntity(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user id: " + userId));
    }

    private ProfileResponse toResponse(Profile profile) {
        return ProfileResponse.builder()
                .userId(profile.getUserId())
                .name(profile.getName())
                .title(profile.getTitle())
                .summary(profile.getSummary())
                .skillsFromString(profile.getSkills())
                .experience(profile.getExperience())
                .education(profile.getEducation())
                .resumeFilename(profile.getResumeFilename())
                .resumeContentType(profile.getResumeContentType())
                .hasResume(profile.getResumeData() != null && profile.getResumeData().length > 0)
                .build();
    }
}
