package com.careerlink.application.dto;

import java.time.LocalDateTime;

public class ApplicationResponse {
    private Long applicationId;
    private Long jobId;
    private Long userId;
    private String status;
    private String coverLetter;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;
    private JobInfo job;
    private ApplicantInfo applicant;

    public ApplicationResponse() {}

    public Long getApplicationId() { return applicationId; }
    public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCoverLetter() { return coverLetter; }
    public void setCoverLetter(String coverLetter) { this.coverLetter = coverLetter; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public JobInfo getJob() { return job; }
    public void setJob(JobInfo job) { this.job = job; }
    public ApplicantInfo getApplicant() { return applicant; }
    public void setApplicant(ApplicantInfo applicant) { this.applicant = applicant; }

    public static ApplicationResponseBuilder builder() { return new ApplicationResponseBuilder(); }

    public static class ApplicationResponseBuilder {
        private Long applicationId;
        private Long jobId;
        private Long userId;
        private String status;
        private String coverLetter;
        private LocalDateTime appliedAt;
        private LocalDateTime updatedAt;
        private JobInfo job;
        private ApplicantInfo applicant;

        public ApplicationResponseBuilder applicationId(Long applicationId) { this.applicationId = applicationId; return this; }
        public ApplicationResponseBuilder jobId(Long jobId) { this.jobId = jobId; return this; }
        public ApplicationResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public ApplicationResponseBuilder status(String status) { this.status = status; return this; }
        public ApplicationResponseBuilder coverLetter(String coverLetter) { this.coverLetter = coverLetter; return this; }
        public ApplicationResponseBuilder appliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; return this; }
        public ApplicationResponseBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public ApplicationResponseBuilder job(JobInfo job) { this.job = job; return this; }
        public ApplicationResponseBuilder applicant(ApplicantInfo applicant) { this.applicant = applicant; return this; }

        public ApplicationResponse build() {
            ApplicationResponse r = new ApplicationResponse();
            r.applicationId = this.applicationId;
            r.jobId = this.jobId;
            r.userId = this.userId;
            r.status = this.status;
            r.coverLetter = this.coverLetter;
            r.appliedAt = this.appliedAt;
            r.updatedAt = this.updatedAt;
            r.job = this.job;
            r.applicant = this.applicant;
            return r;
        }
    }
}
