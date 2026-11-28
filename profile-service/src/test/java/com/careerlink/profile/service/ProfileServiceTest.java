package com.careerlink.profile.service;

import com.careerlink.profile.dto.ProfileRequest;
import com.careerlink.profile.dto.ProfileResponse;
import com.careerlink.profile.entity.Profile;
import com.careerlink.profile.repository.ProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {

    @Mock
    private ProfileRepository profileRepository;

    @InjectMocks
    private ProfileService profileService;

    private Profile profile;
    private ProfileRequest profileRequest;

    @BeforeEach
    void setUp() {
        profile = Profile.builder()
                .userId(1L)
                .name("John Doe")
                .skills("Java, Spring, Microservices")
                .experience("5 years experience")
                .build();

        profileRequest = ProfileRequest.builder()
                .name("John Doe")
                .skills("Java, Spring, Microservices")
                .experience("5 years experience")
                .build();
    }

    @Test
    @DisplayName("Create profile - Success")
    void createProfile_Success() {
        when(profileRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(profileRepository.save(any(Profile.class))).thenReturn(profile);

        ProfileResponse response = profileService.createOrUpdateProfile(1L, profileRequest);

        assertNotNull(response);
        assertEquals(1L, response.getUserId());
        assertEquals("John Doe", response.getName());
        verify(profileRepository, times(1)).save(any(Profile.class));
    }

    @Test
    @DisplayName("Update profile - Success")
    void updateProfile_Success() {
        Profile updatedProfile = Profile.builder()
                .userId(1L)
                .name("John Updated")
                .skills("Java, Go")
                .experience("6 years")
                .build();

        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(profile));
        when(profileRepository.save(any(Profile.class))).thenReturn(updatedProfile);

        ProfileResponse response = profileService.createOrUpdateProfile(1L,
                ProfileRequest.builder().name("John Updated").skills("Java, Go").experience("6 years").build());

        assertEquals("John Updated", response.getName());
        assertEquals(List.of("Java", "Go"), response.getSkills());
    }

    @Test
    @DisplayName("Get profile - Success")
    void getProfile_Success() {
        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(profile));
        ProfileResponse response = profileService.getProfileByUserId(1L);
        assertEquals("John Doe", response.getName());
    }

    @Test
    @DisplayName("Get profile - Not found throws exception")
    void getProfile_NotFound() {
        when(profileRepository.findByUserId(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> profileService.getProfileByUserId(99L));
    }

    @Test
    @DisplayName("Profile exists - returns true")
    void profileExists_True() {
        when(profileRepository.existsByUserId(1L)).thenReturn(true);
        assertTrue(profileService.profileExists(1L));
    }

    @Test
    @DisplayName("Get all profiles - returns list")
    void getAllProfiles_ReturnsList() {
        when(profileRepository.findAll()).thenReturn(List.of(profile));
        List<ProfileResponse> list = profileService.getAllProfiles();
        assertEquals(1, list.size());
    }
}
