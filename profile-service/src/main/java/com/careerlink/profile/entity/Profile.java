package com.careerlink.profile.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "profiles")
public class Profile {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false)
    private String name;

    @Column(length = 200)
    private String title;

    @Column(length = 2000)
    private String summary;

    @Column(length = 2000)
    private String skills;

    @Column(length = 4000)
    private String experience;

    @Column(length = 2000)
    private String education;

    // Store resume as PostgreSQL bytea (not OID large object) so it can be read
    // reliably outside the save transaction. @Lob defaults to OID in Postgres and
    // returns null when the large-object handle is read in a different request.
    @Column(name = "resume_data", columnDefinition = "bytea")
    private byte[] resumeData;

    @Column(name = "resume_filename")
    private String resumeFilename;

    @Column(name = "resume_content_type")
    private String resumeContentType;

    public Profile() {}

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }
    public byte[] getResumeData() { return resumeData; }
    public void setResumeData(byte[] resumeData) { this.resumeData = resumeData; }
    public String getResumeFilename() { return resumeFilename; }
    public void setResumeFilename(String resumeFilename) { this.resumeFilename = resumeFilename; }
    public String getResumeContentType() { return resumeContentType; }
    public void setResumeContentType(String resumeContentType) { this.resumeContentType = resumeContentType; }

    public static ProfileBuilder builder() {
        return new ProfileBuilder();
    }

    public static class ProfileBuilder {
        private Long userId;
        private String name;
        private String title;
        private String summary;
        private String skills;
        private String experience;
        private String education;
        private byte[] resumeData;
        private String resumeFilename;
        private String resumeContentType;

        public ProfileBuilder userId(Long userId) { this.userId = userId; return this; }
        public ProfileBuilder name(String name) { this.name = name; return this; }
        public ProfileBuilder title(String title) { this.title = title; return this; }
        public ProfileBuilder summary(String summary) { this.summary = summary; return this; }
        public ProfileBuilder skills(String skills) { this.skills = skills; return this; }
        public ProfileBuilder experience(String experience) { this.experience = experience; return this; }
        public ProfileBuilder education(String education) { this.education = education; return this; }
        public ProfileBuilder resumeData(byte[] resumeData) { this.resumeData = resumeData; return this; }
        public ProfileBuilder resumeFilename(String resumeFilename) { this.resumeFilename = resumeFilename; return this; }
        public ProfileBuilder resumeContentType(String resumeContentType) { this.resumeContentType = resumeContentType; return this; }

        public Profile build() {
            Profile p = new Profile();
            p.userId = this.userId;
            p.name = this.name;
            p.title = this.title;
            p.summary = this.summary;
            p.skills = this.skills;
            p.experience = this.experience;
            p.education = this.education;
            p.resumeData = this.resumeData;
            p.resumeFilename = this.resumeFilename;
            p.resumeContentType = this.resumeContentType;
            return p;
        }
    }
}
