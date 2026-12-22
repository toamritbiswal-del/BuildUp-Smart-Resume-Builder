package com.amritdev.resumeBuilder.config;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.document.User;
import com.amritdev.resumeBuilder.repository.ResumeRepository;
import com.amritdev.resumeBuilder.repository.UserRepository;
import com.amritdev.resumeBuilder.utl.AppConstants;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@ConditionalOnProperty(name = "app.demo-user.enabled", havingValue = "true")
@RequiredArgsConstructor
@Slf4j
public class DemoUserSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        User basicUser = ensureUser(
                "Demo User",
                "demo@example.com",
                "DemoUser@123",
                "basic");
        ensureSampleResume(basicUser, "Software Engineer Resume", "template1");

        User premiumUser = ensureUser(
                "Demo Pro User",
                "premium@example.com",
                "DemoPro@123",
                AppConstants.PREMIUM);
        ensureSampleResume(premiumUser, "Senior Full-Stack Resume", "template2");
    }

    private User ensureUser(String name, String email, String rawPassword, String plan) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User user = User.builder()
                    .name(name)
                    .email(email)
                    .password(passwordEncoder.encode(rawPassword))
                    .subscriptionPlan(plan)
                    .emailVerified(true)
                    .build();
            User saved = userRepository.save(user);
            log.info("Seeded demo {} user: {}", plan, email);
            return saved;
        });
    }

    private void ensureSampleResume(User user, String title, String theme) {
        if (!resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).isEmpty()) {
            return;
        }
        String now = LocalDateTime.now().toString();
        Resume resume = Resume.builder()
                .userId(user.getId())
                .title(title)
                .template(Resume.Template.builder()
                        .theme(theme)
                        .colorPalette(List.of("#8B6F47"))
                        .build())
                .profileInfo(Resume.ProfileInfo.builder()
                        .fullName(user.getName())
                        .designation("Full-Stack Software Engineer")
                        .summary("Results-driven software engineer with 4+ years of experience building scalable web applications using React, Spring Boot, and MongoDB.")
                        .build())
                .contactInfo(Resume.ContactInfo.builder()
                        .email(user.getEmail())
                        .phone("+91 98765 43210")
                        .address("Bengaluru, India")
                        .linkedin("https://linkedin.com/in/demo-user")
                        .github("https://github.com/demo-user")
                        .portfolioWebsite("https://buildup-demo.example.com")
                        .build())
                .workExperience(List.of(Resume.WorkExperience.builder()
                        .role("Software Engineer")
                        .company("Acme Tech Solutions")
                        .location("Bengaluru, India")
                        .startDate("2022-06")
                        .endDate("Present")
                        .description("Built RESTful microservices with Spring Boot and MongoDB reducing API latency by 35%. Developed responsive React dashboards serving 50k+ monthly users.")
                        .build()))
                .education(List.of(Resume.Education.builder()
                        .degree("B.Tech in Computer Science")
                        .institution("National Institute of Technology")
                        .location("India")
                        .startDate("2018-08")
                        .endDate("2022-05")
                        .build()))
                .skills(List.of(
                        Resume.Skill.builder().name("Java / Spring Boot").level("Expert").build(),
                        Resume.Skill.builder().name("React / Tailwind CSS").level("Advanced").build(),
                        Resume.Skill.builder().name("MongoDB").level("Advanced").build(),
                        Resume.Skill.builder().name("Docker").level("Intermediate").build()))
                .projects(List.of(Resume.Project.builder()
                        .name("BuildUp AI Resume Builder")
                        .description("Full-stack resume platform featuring PDF parsing, ATS scoring, and real-time template previews.")
                        .gitHubUrl("https://github.com/demo-user/buildup")
                        .build()))
                .certifications(List.of(Resume.Certification.builder()
                        .name("AWS Certified Cloud Practitioner")
                        .issuer("Amazon Web Services")
                        .issueDate("2024-03")
                        .build()))
                .languages(List.of(
                        Resume.Language.builder().name("English").proficiency("Fluent").build(),
                        Resume.Language.builder().name("Hindi").proficiency("Native").build()))
                .interests(List.of(
                        Resume.Interest.builder().name("Open Source").build(),
                        Resume.Interest.builder().name("System Design").build()))
                .createdAt(now)
                .updatedAt(now)
                .build();
        resumeRepository.save(resume);
        log.info("Seeded sample resume '{}' for demo user {}", title, user.getEmail());
    }
}
