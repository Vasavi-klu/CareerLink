package com.careerlink.profile.dto;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class ProfileResponse {
    private Long userId;
    private String name;
    private String title;
    private String summary;
    private List<String> skills;
    private String experience;
    private String education;
    private String resumeFilename;
    private String resumeContentType;
    private boolean hasResume;

    public ProfileResponse() {}

    public ProfileResponse(Long userId, String name, String title, String summary,
                           List<String> skills, String experience, String education,
                           String resumeFilename, String resumeContentType, boolean hasResume) {
        this.userId = userId;
        this.name = name;
        this.title = title;
        this.summary = summary;
        this.skills = skills;
        this.experience = experience;
        this.education = education;
        this.resumeFilename = resumeFilename;
        this.resumeContentType = resumeContentType;
        this.hasResume = hasResume;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }
    public String getResumeFilename() { return resumeFilename; }
    public void setResumeFilename(String resumeFilename) { this.resumeFilename = resumeFilename; }
    public String getResumeContentType() { return resumeContentType; }
    public void setResumeContentType(String resumeContentType) { this.resumeContentType = resumeContentType; }
    public boolean isHasResume() { return hasResume; }
    public void setHasResume(boolean hasResume) { this.hasResume = hasResume; }

    public static ProfileResponseBuilder builder() {
        return new ProfileResponseBuilder();
    }

    public static class ProfileResponseBuilder {
        private Long userId;
        private String name;
        private String title;
        private String summary;
        private List<String> skills;
        private String experience;
        private String education;
        private String resumeFilename;
        private String resumeContentType;
        private boolean hasResume;

        public ProfileResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public ProfileResponseBuilder name(String name) { this.name = name; return this; }
        public ProfileResponseBuilder title(String title) { this.title = title; return this; }
        public ProfileResponseBuilder summary(String summary) { this.summary = summary; return this; }
        public ProfileResponseBuilder skills(List<String> skills) { this.skills = skills; return this; }
        public ProfileResponseBuilder skillsFromString(String skillsStr) {
            if (skillsStr == null || skillsStr.isEmpty()) {
                this.skills = Collections.emptyList();
            } else {
                this.skills = Arrays.stream(skillsStr.split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toList());
            }
            return this;
        }
        public ProfileResponseBuilder experience(String experience) { this.experience = experience; return this; }
        public ProfileResponseBuilder education(String education) { this.education = education; return this; }
        public ProfileResponseBuilder resumeFilename(String resumeFilename) { this.resumeFilename = resumeFilename; return this; }
        public ProfileResponseBuilder resumeContentType(String resumeContentType) { this.resumeContentType = resumeContentType; return this; }
        public ProfileResponseBuilder hasResume(boolean hasResume) { this.hasResume = hasResume; return this; }

        public ProfileResponse build() {
            return new ProfileResponse(userId, name, title, summary, skills, experience, education,
                    resumeFilename, resumeContentType, hasResume);
        }
    }
}
