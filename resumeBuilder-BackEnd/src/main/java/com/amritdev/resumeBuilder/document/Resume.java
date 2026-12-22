package com.amritdev.resumeBuilder.document;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "resumes")
public class Resume {
    @Id
    @JsonProperty("_id")
    private String id;
    private String userId;
    private String title;
    private String careerTrack;
    private String targetRole;
    private String targetCompany;
    private String jobDescription;
    private AtsSnapshot atsSnapshot;
    private String thumbnailLink;
    private Template template;
    private ProfileInfo profileInfo;
    private ContactInfo contactInfo;
    private List<Education> education;
    private List<WorkExperience> workExperience;
    private List<Skill> skills;
    private List<Project> projects;
    private List<Certification> certifications;
    private List<Language> languages;
    private List<Interest> interests;
    private String createdAt;
    private String updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Template {
        private String theme;
        private List<String> colorPalette;

    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProfileInfo {
        private String fullName;
        private String designation;
        private String profilePreviewUrl;
        private String summary;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ContactInfo {
        private String email;
        private String phone;
        private String address;
        private String linkedin;
        private String github;
        private String portfolioWebsite;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Education {
        private String degree;
        private String institution;
        private String location;
        private String startDate;
        private String endDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WorkExperience {
        private String role;
        private String company;
        private String startDate;
        private String endDate;
        private String description;
        private String location;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Skill {
        private String name;
        private String level;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Project {
        private String name;
        private String description;
        private String gitHubUrl;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Certification {
        private String name;
        private String issuer;
        private String issueDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Language {
        private String name;
        private String proficiency;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Interest {
        private String name;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AtsSnapshot {
        private Integer overallScore;
        private Integer jdMatchScore;
        private Integer matchedKeywords;
        private Integer totalKeywords;
        private String grade;
        private String updatedAt;
    }
}
