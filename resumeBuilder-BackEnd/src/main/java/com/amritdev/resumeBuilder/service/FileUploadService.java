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
import com.amritdev.resumeBuilder.exception.ResourceNotFoundException;
import com.amritdev.resumeBuilder.repository.ResumeRepository;
import com.cloudinary.Cloudinary;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FileUploadService {

    private static final long MAX_IMAGE_BYTES = 5 * 1024 * 1024;

    private final ResumeRepository resumeRepository;
    private final AuthService authService;
    private final Cloudinary cloudinary;

    public Map<String, String> uploadSingleImage(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Image file must be 5MB or smaller");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed");
        }
        Map<String, Object> imageUploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("resource_type", "image"));
        return Map.of("imageUrl", (String) imageUploadResult.get("secure_url"));
    }

    public Map<String, String> uploadResumeImages(String resumeId, MultipartFile thumbnail, MultipartFile profileImage,
            Object principal) throws IOException {
        AuthResponse response = authService.getProfile(principal);
        Map<String, String> returnValue = new HashMap<>();
        Resume existingResume = resumeRepository.findByUserIdAndId(response.getId(), resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        if (Objects.nonNull(thumbnail)) {
            Map<String, String> uploadResult = uploadSingleImage(thumbnail);
            existingResume.setThumbnailLink(uploadResult.get("imageUrl"));
        }
        returnValue.put("thumbnailLink", existingResume.getThumbnailLink());
        if (Objects.nonNull(profileImage)) {
            if (Objects.isNull(existingResume.getProfileInfo())) {
                existingResume.setProfileInfo(new Resume.ProfileInfo());
            }
            Map<String, String> uploadResult = uploadSingleImage(profileImage);
            existingResume.getProfileInfo().setProfilePreviewUrl(uploadResult.get("imageUrl"));
        }
        String profileImageLink = existingResume.getProfileInfo() != null
                ? existingResume.getProfileInfo().getProfilePreviewUrl()
                : null;
        returnValue.put("profileImageLink", profileImageLink);
        resumeRepository.save(existingResume);
        return returnValue;

    }

}
