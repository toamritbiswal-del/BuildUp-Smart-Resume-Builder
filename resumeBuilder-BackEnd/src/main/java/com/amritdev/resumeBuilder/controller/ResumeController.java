package com.amritdev.resumeBuilder.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.CreateResumeRequest;
import com.amritdev.resumeBuilder.service.FileUploadService;
import com.amritdev.resumeBuilder.service.ResumeService;
import com.amritdev.resumeBuilder.utl.AppConstants;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping(AppConstants.RESUME_CONTROLLER)
public class ResumeController {

    private final ResumeService resumeService;
    private final FileUploadService fileUploadService;

    @PostMapping
    public ResponseEntity<?> createResume(@Valid @RequestBody CreateResumeRequest request,
            Authentication authentication) {
        Resume newResume = resumeService.createResume(request, authentication.getPrincipal());
        return ResponseEntity.status(HttpStatus.CREATED).body(newResume);
    }

    @GetMapping
    public ResponseEntity<?> getUserResume(Authentication authentication) {
        List<Resume> resumes = resumeService.getUserResumes(authentication.getPrincipal());
        return ResponseEntity.ok(resumes);
    }

    @GetMapping(AppConstants.ID)
    public ResponseEntity<?> getResumeById(@PathVariable String id, Authentication authentication) {
        Resume resume = resumeService.findByUserIdAndId(id, authentication.getPrincipal());
        return ResponseEntity.ok(resume);
    }

    @PutMapping(AppConstants.ID)
    public ResponseEntity<?> updateResume(@PathVariable String id, @RequestBody Resume Updatededata,
            Authentication authentication) {
        Resume updatedResume = resumeService.updateResume(id, Updatededata, authentication.getPrincipal());
        return ResponseEntity.ok(updatedResume);
    }

    @PutMapping(AppConstants.UPLOAD_RESUME_IMAGE)
    public ResponseEntity<?> uploadResumeImages(@PathVariable String id,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail,
            @RequestPart(value = "profileImage", required = false) MultipartFile profileImage,
            Authentication authentication) throws IOException {
        Map<String, String> response = fileUploadService.uploadResumeImages(id, thumbnail, profileImage,
                authentication.getPrincipal());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping(AppConstants.ID)
    public ResponseEntity<?> deleteResume(@PathVariable String id, Authentication authentication) {
        resumeService.deleteResume(id, authentication.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }

}
