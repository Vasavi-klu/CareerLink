package com.careerlink.application.dto;

import java.time.LocalDateTime;

public class JobInfo {
    private Long jobId;
    private String title;
    private String company;
    private String location;
    private Long postedBy;
    private Boolean acceptingApplications;
    private Boolean active;
    private LocalDateTime createdAt;

    public JobInfo() {}

    public JobInfo(Long jobId, String title, String company, String location, Long postedBy,
                   Boolean acceptingApplications, Boolean active, LocalDateTime createdAt) {
        this.jobId = jobId;
        this.title = title;
        this.company = company;
        this.location = location;
        this.postedBy = postedBy;
        this.acceptingApplications = acceptingApplications;
        this.active = active;
        this.createdAt = createdAt;
    }

    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Long getPostedBy() { return postedBy; }
    public void setPostedBy(Long postedBy) { this.postedBy = postedBy; }
    public Boolean getAcceptingApplications() { return acceptingApplications; }
    public void setAcceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static JobInfoBuilder builder() { return new JobInfoBuilder(); }

    public static class JobInfoBuilder {
        private Long jobId;
        private String title;
        private String company;
        private String location;
        private Long postedBy;
        private Boolean acceptingApplications;
        private Boolean active;
        private LocalDateTime createdAt;

        public JobInfoBuilder jobId(Long jobId) { this.jobId = jobId; return this; }
        public JobInfoBuilder title(String title) { this.title = title; return this; }
        public JobInfoBuilder company(String company) { this.company = company; return this; }
        public JobInfoBuilder location(String location) { this.location = location; return this; }
        public JobInfoBuilder postedBy(Long postedBy) { this.postedBy = postedBy; return this; }
        public JobInfoBuilder acceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; return this; }
        public JobInfoBuilder active(Boolean active) { this.active = active; return this; }
        public JobInfoBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public JobInfo build() {
            return new JobInfo(jobId, title, company, location, postedBy, acceptingApplications, active, createdAt);
        }
    }
}
