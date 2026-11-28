package com.careerlink.application.dto;

import jakarta.validation.constraints.NotNull;

public class ApplyRequest {

    @NotNull(message = "Job ID is required")
    private Long jobId;

    private String coverLetter;

    public ApplyRequest() {}

    public ApplyRequest(Long jobId, String coverLetter) {
        this.jobId = jobId;
        this.coverLetter = coverLetter;
    }

    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public String getCoverLetter() { return coverLetter; }
    public void setCoverLetter(String coverLetter) { this.coverLetter = coverLetter; }

    public static ApplyRequestBuilder builder() { return new ApplyRequestBuilder(); }

    public static class ApplyRequestBuilder {
        private Long jobId;
        private String coverLetter;
        public ApplyRequestBuilder jobId(Long jobId) { this.jobId = jobId; return this; }
        public ApplyRequestBuilder coverLetter(String coverLetter) { this.coverLetter = coverLetter; return this; }
        public ApplyRequest build() { return new ApplyRequest(jobId, coverLetter); }
    }
}
