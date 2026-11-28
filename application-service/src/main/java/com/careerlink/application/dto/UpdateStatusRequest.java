package com.careerlink.application.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class UpdateStatusRequest {

    @NotNull(message = "Status is required")
    @Pattern(regexp = "^(APPLIED|SHORTLISTED|REJECTED)$", message = "Status must be APPLIED, SHORTLISTED, or REJECTED")
    private String status;

    public UpdateStatusRequest() {}

    public UpdateStatusRequest(String status) { this.status = status; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public static UpdateStatusRequestBuilder builder() { return new UpdateStatusRequestBuilder(); }

    public static class UpdateStatusRequestBuilder {
        private String status;
        public UpdateStatusRequestBuilder status(String status) { this.status = status; return this; }
        public UpdateStatusRequest build() { return new UpdateStatusRequest(status); }
    }
}
