package com.careerlink.job.dto;

import java.time.LocalDateTime;

public class JobResponse {
    private Long jobId;
    private String title;
    private String company;
    private String location;
    private String description;
    private String requirements;
    private String salaryRange;
    private Long postedBy;
    private Boolean acceptingApplications;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public JobResponse() {}

    public JobResponse(Long jobId, String title, String company, String location, String description,
                       String requirements, String salaryRange, Long postedBy, Boolean acceptingApplications,
                       Boolean active, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.jobId = jobId;
        this.title = title;
        this.company = company;
        this.location = location;
        this.description = description;
        this.requirements = requirements;
        this.salaryRange = salaryRange;
        this.postedBy = postedBy;
        this.acceptingApplications = acceptingApplications;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }
    public String getSalaryRange() { return salaryRange; }
    public void setSalaryRange(String salaryRange) { this.salaryRange = salaryRange; }
    public Long getPostedBy() { return postedBy; }
    public void setPostedBy(Long postedBy) { this.postedBy = postedBy; }
    public Boolean getAcceptingApplications() { return acceptingApplications; }
    public void setAcceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static JobResponseBuilder builder() {
        return new JobResponseBuilder();
    }

    public static class JobResponseBuilder {
        private Long jobId;
        private String title;
        private String company;
        private String location;
        private String description;
        private String requirements;
        private String salaryRange;
        private Long postedBy;
        private Boolean acceptingApplications;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public JobResponseBuilder jobId(Long jobId) { this.jobId = jobId; return this; }
        public JobResponseBuilder title(String title) { this.title = title; return this; }
        public JobResponseBuilder company(String company) { this.company = company; return this; }
        public JobResponseBuilder location(String location) { this.location = location; return this; }
        public JobResponseBuilder description(String description) { this.description = description; return this; }
        public JobResponseBuilder requirements(String requirements) { this.requirements = requirements; return this; }
        public JobResponseBuilder salaryRange(String salaryRange) { this.salaryRange = salaryRange; return this; }
        public JobResponseBuilder postedBy(Long postedBy) { this.postedBy = postedBy; return this; }
        public JobResponseBuilder acceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; return this; }
        public JobResponseBuilder active(Boolean active) { this.active = active; return this; }
        public JobResponseBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public JobResponseBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public JobResponse build() {
            return new JobResponse(jobId, title, company, location, description, requirements, salaryRange, postedBy, acceptingApplications, active, createdAt, updatedAt);
        }
    }
}
