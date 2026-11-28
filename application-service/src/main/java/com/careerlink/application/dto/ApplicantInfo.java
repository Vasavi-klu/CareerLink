package com.careerlink.application.dto;

public class ApplicantInfo {
    private Long userId;
    private String name;
    private String title;
    private java.util.List<String> skills;
    private String experience;
    private boolean hasResume;

    public ApplicantInfo() {}

    public ApplicantInfo(Long userId, String name, String title, java.util.List<String> skills, String experience, boolean hasResume) {
        this.userId = userId;
        this.name = name;
        this.title = title;
        this.skills = skills;
        this.experience = experience;
        this.hasResume = hasResume;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public java.util.List<String> getSkills() { return skills; }
    public void setSkills(java.util.List<String> skills) { this.skills = skills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public boolean isHasResume() { return hasResume; }
    public void setHasResume(boolean hasResume) { this.hasResume = hasResume; }

    public static ApplicantInfoBuilder builder() { return new ApplicantInfoBuilder(); }

    public static class ApplicantInfoBuilder {
        private Long userId;
        private String name;
        private String title;
        private java.util.List<String> skills;
        private String experience;
        private boolean hasResume;

        public ApplicantInfoBuilder userId(Long userId) { this.userId = userId; return this; }
        public ApplicantInfoBuilder name(String name) { this.name = name; return this; }
        public ApplicantInfoBuilder title(String title) { this.title = title; return this; }
        public ApplicantInfoBuilder skills(java.util.List<String> skills) { this.skills = skills; return this; }
        public ApplicantInfoBuilder experience(String experience) { this.experience = experience; return this; }
        public ApplicantInfoBuilder hasResume(boolean hasResume) { this.hasResume = hasResume; return this; }

        public ApplicantInfo build() { return new ApplicantInfo(userId, name, title, skills, experience, hasResume); }
    }
}
