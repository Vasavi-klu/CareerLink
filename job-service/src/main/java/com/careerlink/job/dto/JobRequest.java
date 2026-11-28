package com.careerlink.job.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class JobRequest {

    @NotBlank(message = "Job title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;

    @NotBlank(message = "Company name is required")
    @Size(max = 200, message = "Company name must be at most 200 characters")
    private String company;

    @NotBlank(message = "Location is required")
    @Size(max = 200, message = "Location must be at most 200 characters")
    private String location;

    @Size(max = 4000, message = "Description must be at most 4000 characters")
    private String description;

    @Size(max = 1000, message = "Requirements must be at most 1000 characters")
    private String requirements;

    @Size(max = 100, message = "Salary range must be at most 100 characters")
    private String salaryRange;

    public JobRequest() {}

    public JobRequest(String title, String company, String location, String description,
                      String requirements, String salaryRange) {
        this.title = title;
        this.company = company;
        this.location = location;
        this.description = description;
        this.requirements = requirements;
        this.salaryRange = salaryRange;
    }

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

    public static JobRequestBuilder builder() {
        return new JobRequestBuilder();
    }

    public static class JobRequestBuilder {
        private String title;
        private String company;
        private String location;
        private String description;
        private String requirements;
        private String salaryRange;

        public JobRequestBuilder title(String title) { this.title = title; return this; }
        public JobRequestBuilder company(String company) { this.company = company; return this; }
        public JobRequestBuilder location(String location) { this.location = location; return this; }
        public JobRequestBuilder description(String description) { this.description = description; return this; }
        public JobRequestBuilder requirements(String requirements) { this.requirements = requirements; return this; }
        public JobRequestBuilder salaryRange(String salaryRange) { this.salaryRange = salaryRange; return this; }

        public JobRequest build() {
            return new JobRequest(title, company, location, description, requirements, salaryRange);
        }
    }
}
