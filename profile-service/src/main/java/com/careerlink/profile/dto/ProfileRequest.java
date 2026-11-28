package com.careerlink.profile.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class ProfileRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must be at most 100 characters")
    private String name;

    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;

    @Size(max = 2000, message = "Summary must be at most 2000 characters")
    private String summary;

    private Object skills;

    @Size(max = 4000, message = "Experience must be at most 4000 characters")
    private String experience;

    @Size(max = 2000, message = "Education must be at most 2000 characters")
    private String education;

    public ProfileRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public Object getSkills() { return skills; }
    public void setSkills(Object skills) { this.skills = skills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }

    @JsonIgnore
    public String getSkillsAsString() {
        if (skills == null) return null;
        if (skills instanceof String) return (String) skills;
        if (skills instanceof List) {
            return ((List<?>) skills).stream()
                    .map(Object::toString)
                    .collect(Collectors.joining(","));
        }
        return skills.toString();
    }

    @JsonIgnore
    public List<String> getSkillsAsList() {
        if (skills == null) return java.util.Collections.emptyList();
        if (skills instanceof List) {
            return ((List<?>) skills).stream()
                    .map(Object::toString)
                    .collect(Collectors.toList());
        }
        String s = skills.toString();
        if (s.isEmpty()) return java.util.Collections.emptyList();
        return Arrays.stream(s.split(","))
                .map(String::trim)
                .filter(x -> !x.isEmpty())
                .collect(Collectors.toList());
    }

    public static ProfileRequestBuilder builder() {
        return new ProfileRequestBuilder();
    }

    public static class ProfileRequestBuilder {
        private String name;
        private String title;
        private String summary;
        private Object skills;
        private String experience;
        private String education;

        public ProfileRequestBuilder name(String name) { this.name = name; return this; }
        public ProfileRequestBuilder title(String title) { this.title = title; return this; }
        public ProfileRequestBuilder summary(String summary) { this.summary = summary; return this; }
        public ProfileRequestBuilder skills(Object skills) { this.skills = skills; return this; }
        public ProfileRequestBuilder experience(String experience) { this.experience = experience; return this; }
        public ProfileRequestBuilder education(String education) { this.education = education; return this; }

        public ProfileRequest build() {
            ProfileRequest r = new ProfileRequest();
            r.name = this.name;
            r.title = this.title;
            r.summary = this.summary;
            r.skills = this.skills;
            r.experience = this.experience;
            r.education = this.education;
            return r;
        }
    }
}
