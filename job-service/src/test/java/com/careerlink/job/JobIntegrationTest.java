package com.careerlink.job;

import com.careerlink.common.security.JwtUtil;
import com.careerlink.job.dto.JobRequest;
import com.careerlink.job.entity.Job;
import com.careerlink.job.repository.JobRepository;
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
class JobIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private String recruiterToken;
    private String seekerToken;

    @BeforeEach
    void setUp() {
        jobRepository.deleteAll();
        recruiterToken = "Bearer " + jwtUtil.generateToken(10L, "recruiter1", "r@test.com", "RECRUITER");
        seekerToken = "Bearer " + jwtUtil.generateToken(1L, "seeker1", "s@test.com", "JOB_SEEKER");
    }

    @Test
    @DisplayName("POST /api/jobs - Recruiter creates job")
    void createJob_RecruiterSuccess() throws Exception {
        JobRequest request = JobRequest.builder()
                .title("Java Dev")
                .company("Tech Corp")
                .location("NYC")
                .description("Good job")
                .build();

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Java Dev"))
                .andExpect(jsonPath("$.data.company").value("Tech Corp"))
                .andExpect(jsonPath("$.data.postedBy").value(10));
    }

    @Test
    @DisplayName("POST /api/jobs - Job Seeker forbidden")
    void createJob_SeekerForbidden() throws Exception {
        JobRequest request = JobRequest.builder().title("T").company("C").location("L").build();

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET /api/jobs - Browse without auth (public read) returns list via filter")
    void getAllJobs_PublicEndpoint() throws Exception {
        Job job = Job.builder().title("T").company("C").location("L").postedBy(10L).build();
        jobRepository.save(job);

        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /api/jobs/{id} - Get by id")
    void getJobById() throws Exception {
        Job job = Job.builder().title("Dev").company("C").location("L").postedBy(10L).build();
        job = jobRepository.save(job);

        mockMvc.perform(get("/api/jobs/" + job.getJobId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Dev"));
    }

    @Test
    @DisplayName("PUT /api/jobs/{id} - Recruiter updates own job")
    void updateJob_Success() throws Exception {
        Job job = Job.builder().title("Old").company("C").location("L").postedBy(10L).build();
        job = jobRepository.save(job);

        JobRequest update = JobRequest.builder().title("New").company("C").location("L").build();

        mockMvc.perform(put("/api/jobs/" + job.getJobId())
                        .header("Authorization", recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("New"));
    }

    @Test
    @DisplayName("DELETE /api/jobs/{id} - Recruiter deletes own job")
    void deleteJob_Success() throws Exception {
        Job job = Job.builder().title("T").company("C").location("L").postedBy(10L).build();
        job = jobRepository.save(job);

        mockMvc.perform(delete("/api/jobs/" + job.getJobId())
                        .header("Authorization", recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
