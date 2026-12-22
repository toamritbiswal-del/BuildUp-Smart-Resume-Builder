package com.amritdev.resumeBuilder.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.dto.CreateResumeRequest;
import com.amritdev.resumeBuilder.exception.ResourceNotFoundException;
import com.amritdev.resumeBuilder.repository.ResumeRepository;
import com.amritdev.resumeBuilder.utl.AppConstants;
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
        newResume.setCareerTrack(request.getCareerTrack());
        newResume.setTargetRole(request.getTargetRole());
        newResume.setTargetCompany(request.getTargetCompany());
        newResume.setJobDescription(request.getJobDescription());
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
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        return existingResume;
    }

    public Resume updateResume(String id, Resume updatedData, Object principal) {
        AuthResponse response = authService.getProfile(principal);
        Resume existingResume = resumeRepository.findByUserIdAndId(response.getId(), id)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        if (updatedData.getTitle() != null) {
            existingResume.setTitle(updatedData.getTitle());
        }
        if (updatedData.getCareerTrack() != null) {
            existingResume.setCareerTrack(updatedData.getCareerTrack());
        }
        if (updatedData.getTargetRole() != null) {
            existingResume.setTargetRole(updatedData.getTargetRole());
        }
        if (updatedData.getTargetCompany() != null) {
            existingResume.setTargetCompany(updatedData.getTargetCompany());
        }
        if (updatedData.getJobDescription() != null) {
            existingResume.setJobDescription(updatedData.getJobDescription());
        }
        if (updatedData.getAtsSnapshot() != null) {
            existingResume.setAtsSnapshot(updatedData.getAtsSnapshot());
        }
        if (updatedData.getThumbnailLink() != null) {
            existingResume.setThumbnailLink(updatedData.getThumbnailLink());
        }
        if (updatedData.getTemplate() != null) {
            String requestedTheme = updatedData.getTemplate().getTheme();
            boolean isPremiumUser = AppConstants.PREMIUM.equalsIgnoreCase(response.getSubscriptionPlan());
            if (requestedTheme != null && !requestedTheme.isBlank()
                    && !"template1".equals(requestedTheme) && !isPremiumUser) {
                throw new AccessDeniedException("Upgrade to Premium to use " + requestedTheme);
            }
            existingResume.setTemplate(updatedData.getTemplate());
        }
        if (updatedData.getProfileInfo() != null) {
            existingResume.setProfileInfo(updatedData.getProfileInfo());
        }
        if (updatedData.getContactInfo() != null) {
            existingResume.setContactInfo(updatedData.getContactInfo());
        }
        if (updatedData.getEducation() != null) {
            existingResume.setEducation(updatedData.getEducation());
        }
        if (updatedData.getWorkExperience() != null) {
            existingResume.setWorkExperience(updatedData.getWorkExperience());
        }
        if (updatedData.getSkills() != null) {
            existingResume.setSkills(updatedData.getSkills());
        }
        if (updatedData.getProjects() != null) {
            existingResume.setProjects(updatedData.getProjects());
        }
        if (updatedData.getCertifications() != null) {
            existingResume.setCertifications(updatedData.getCertifications());
        }
        if (updatedData.getLanguages() != null) {
            existingResume.setLanguages(updatedData.getLanguages());
        }
        if (updatedData.getInterests() != null) {
            existingResume.setInterests(updatedData.getInterests());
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
