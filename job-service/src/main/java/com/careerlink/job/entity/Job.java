package com.careerlink.job.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "jobs")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "job_id")
    private Long jobId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String company;

    @Column(nullable = false)
    private String location;

    @Column(length = 4000)
    private String description;

    @Column(length = 1000)
    private String requirements;

    @Column(name = "salary_range")
    private String salaryRange;

    @Column(name = "posted_by", nullable = false)
    private Long postedBy;

    @Column(name = "accepting_applications")
    private Boolean acceptingApplications = true;

    // Soft-delete flag: deleted listings stay in the DB (so applicants can still
    // see their status + recruiter details) but are hidden from all listings.
    @Column(name = "active")
    private Boolean active = true;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (acceptingApplications == null) {
            acceptingApplications = true;
        }
        if (active == null) {
            active = true;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Job() {}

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
    public Boolean getAcceptingApplications() { return acceptingApplications == null ? Boolean.TRUE : acceptingApplications; }
    public void setAcceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; }
    public Boolean getActive() { return active == null ? Boolean.TRUE : active; }
    public void setActive(Boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static JobBuilder builder() {
        return new JobBuilder();
    }

    public static class JobBuilder {
        private Long jobId;
        private String title;
        private String company;
        private String location;
        private String description;
        private String requirements;
        private String salaryRange;
        private Long postedBy;
        private Boolean acceptingApplications = true;
        private Boolean active = true;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public JobBuilder jobId(Long jobId) { this.jobId = jobId; return this; }
        public JobBuilder title(String title) { this.title = title; return this; }
        public JobBuilder company(String company) { this.company = company; return this; }
        public JobBuilder location(String location) { this.location = location; return this; }
        public JobBuilder description(String description) { this.description = description; return this; }
        public JobBuilder requirements(String requirements) { this.requirements = requirements; return this; }
        public JobBuilder salaryRange(String salaryRange) { this.salaryRange = salaryRange; return this; }
        public JobBuilder postedBy(Long postedBy) { this.postedBy = postedBy; return this; }
        public JobBuilder acceptingApplications(Boolean acceptingApplications) { this.acceptingApplications = acceptingApplications; return this; }
        public JobBuilder active(Boolean active) { this.active = active; return this; }
        public JobBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public JobBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public Job build() {
            Job j = new Job();
            j.jobId = this.jobId;
            j.title = this.title;
            j.company = this.company;
            j.location = this.location;
            j.description = this.description;
            j.requirements = this.requirements;
            j.salaryRange = this.salaryRange;
            j.postedBy = this.postedBy;
            j.acceptingApplications = this.acceptingApplications;
            j.active = this.active;
            j.createdAt = this.createdAt;
            j.updatedAt = this.updatedAt;
            return j;
        }
    }
}
