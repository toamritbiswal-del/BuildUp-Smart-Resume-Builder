package com.amritdev.resumeBuilder.service;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.repository.ResumeRepository;
import com.cloudinary.Cloudinary;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FileUploadService {

    private final ResumeRepository resumeRepository;
    private final AuthService authService;
    private final Cloudinary cloudinary;

    public Map<String, String> uploadSingleImage(MultipartFile file) throws IOException {
        Map<String, Object> imageUploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("resource_type", "image"));
        return Map.of("imageUrl", (String) imageUploadResult.get("secure_url"));
    }

    public Map<String, String> uploadResumeImages(String resumeId, MultipartFile thumbnail, MultipartFile profileImage,
            Object principal) throws IOException {
        AuthResponse response = authService.getProfile(principal);
        Map<String, String> uploadResult = new HashMap<>();
        Map<String, String> returnValue = new HashMap<>();
        Resume existingResume = resumeRepository.findByUserIdAndId(response.getId(), resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        if (Objects.nonNull(thumbnail)) {
            uploadResult = uploadSingleImage(thumbnail);
            existingResume.setThumbnailLink(uploadResult.get("imageUrl"));
        }
        returnValue.put("thumbnailLink", existingResume.getThumbnailLink());
        if (Objects.nonNull(profileImage)) {
            if (Objects.isNull(existingResume.getProfileInfo())) {
                existingResume.setProfileInfo(new Resume.ProfileInfo());
            }
            uploadResult = uploadSingleImage(profileImage);
            existingResume.getProfileInfo().setProfilePreviewUrl(uploadResult.get("imageUrl"));
        }
        returnValue.put("profileImageLink", existingResume.getProfileInfo().getProfilePreviewUrl());
        resumeRepository.save(existingResume);
        return returnValue;

    }

}
