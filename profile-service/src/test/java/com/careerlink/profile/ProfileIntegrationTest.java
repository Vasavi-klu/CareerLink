package com.careerlink.profile;

import com.careerlink.common.security.JwtUtil;
import com.careerlink.profile.dto.ProfileRequest;
import com.careerlink.profile.entity.Profile;
import com.careerlink.profile.repository.ProfileRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProfileRepository profileRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private String seekerToken;
    private String recruiterToken;

    @BeforeEach
    void setUp() {
        profileRepository.deleteAll();
        seekerToken = "Bearer " + jwtUtil.generateToken(1L, "seeker", "s@t.com", "JOB_SEEKER");
        recruiterToken = "Bearer " + jwtUtil.generateToken(2L, "rec", "r@t.com", "RECRUITER");
    }

    @Test
    @DisplayName("POST /api/profiles - Create profile")
    void createProfile_Success() throws Exception {
        ProfileRequest request = ProfileRequest.builder()
                .name("Alice Smith")
                .skills("Java, Spring")
                .experience("3 years")
                .build();

        mockMvc.perform(post("/api/profiles")
                        .header("Authorization", seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Alice Smith"))
                .andExpect(jsonPath("$.data.userId").value(1));
    }

    @Test
    @DisplayName("GET /api/profiles/me - Get my profile")
    void getMyProfile_Success() throws Exception {
        Profile profile = Profile.builder()
                .userId(1L).name("Alice").skills("Java").experience("3y").build();
        profileRepository.save(profile);

        mockMvc.perform(get("/api/profiles/me")
                        .header("Authorization", seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Alice"));
    }

    @Test
    @DisplayName("GET /api/profiles/{userId} - Recruiter views any profile")
    void getProfile_Recruiter() throws Exception {
        Profile profile = Profile.builder()
                .userId(99L).name("Bob").skills("Go").experience("5y").build();
        profileRepository.save(profile);

        mockMvc.perform(get("/api/profiles/99")
                        .header("Authorization", recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Bob"));
    }

    @Test
    @DisplayName("GET /api/profiles/{userId} - Seeker cannot view others")
    void getProfile_SeekerForbidden() throws Exception {
        Profile profile = Profile.builder()
                .userId(99L).name("Bob").skills("Go").experience("5y").build();
        profileRepository.save(profile);

        mockMvc.perform(get("/api/profiles/99")
                        .header("Authorization", seekerToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /api/profiles/{id}/exists - exists check")
    void profileExists() throws Exception {
        Profile profile = Profile.builder().userId(1L).name("A").build();
        profileRepository.save(profile);

        mockMvc.perform(get("/api/profiles/1/exists"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(true));
    }
}
