package com.amritdev.resumeBuilder.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.dto.CreateResumeRequest;
import com.amritdev.resumeBuilder.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final AuthService authService;

    public Resume createResume(CreateResumeRequest request, Object principalObject) {
        Resume newResume = new Resume();
        AuthResponse response = authService.getProfile(principalObject);
        newResume.setTitle(request.getTitle());
        newResume.setUserId(response.getId());
        setDefaultResumeData(newResume);
        Resume savedResume = resumeRepository.save(newResume);
        return savedResume;
    }

    public List<Resume> getUserResumes(Object principalObject) {
        AuthResponse response = authService.getProfile(principalObject);
        List<Resume> resumes = resumeRepository.findByUserIdOrderByUpdatedAtDesc(response.getId());
        return resumes;
    }

    private void setDefaultResumeData(Resume resume) {
        resume.setTemplate(new Resume.Template());
        resume.setProfileInfo(new Resume.ProfileInfo());
        resume.setContactInfo(new Resume.ContactInfo());
        resume.setEducation(new ArrayList<>());
        resume.setWorkExperience(new ArrayList<>());
        resume.setSkills(new ArrayList<>());
        resume.setProjects(new ArrayList<>());
        resume.setCertifications(new ArrayList<>());
        resume.setLanguages(new ArrayList<>());
        resume.setInterests(new ArrayList<>());
        resume.setCreatedAt(LocalDateTime.now().toString());
        resume.setUpdatedAt(LocalDateTime.now().toString());
    }

    public Resume findByUserIdAndId(String resumeId, Object principal) {
        AuthResponse response = authService.getProfile(principal);
        Resume existingResume = resumeRepository.findByUserIdAndId(response.getId(), resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        return existingResume;
    }

    public Resume updateResume(String id, Resume updatededata, Object principal) {
        AuthResponse response = authService.getProfile(principal);
        Resume existingResume = resumeRepository.findByUserIdAndId(response.getId(), id)
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        if (updatededata.getTitle() != null) {
            existingResume.setTitle(updatededata.getTitle());
        }
        if (updatededata.getThumbnailLink() != null) {
            existingResume.setThumbnailLink(updatededata.getThumbnailLink());
        }
        if (updatededata.getTemplate() != null) {
            existingResume.setTemplate(updatededata.getTemplate());
        }
        if (updatededata.getProfileInfo() != null) {
            existingResume.setProfileInfo(updatededata.getProfileInfo());
        }
        if (updatededata.getContactInfo() != null) {
            existingResume.setContactInfo(updatededata.getContactInfo());
        }
        if (updatededata.getEducation() != null) {
            existingResume.setEducation(updatededata.getEducation());
        }
        if (updatededata.getWorkExperience() != null) {
            existingResume.setWorkExperience(updatededata.getWorkExperience());
        }
        if (updatededata.getSkills() != null) {
            existingResume.setSkills(updatededata.getSkills());
        }
        if (updatededata.getProjects() != null) {
            existingResume.setProjects(updatededata.getProjects());
        }
        if (updatededata.getCertifications() != null) {
            existingResume.setCertifications(updatededata.getCertifications());
        }
        if (updatededata.getLanguages() != null) {
            existingResume.setLanguages(updatededata.getLanguages());
        }
        if (updatededata.getInterests() != null) {
            existingResume.setInterests(updatededata.getInterests());
        }
        existingResume.setUpdatedAt(LocalDateTime.now().toString());
        Resume updatedResume = resumeRepository.save(existingResume);
        return updatedResume;
    }

    public void deleteResume(String id, Object principal) {
        AuthResponse response = authService.getProfile(principal);
        resumeRepository.deleteByUserIdAndId(response.getId(), id);
    }
}
