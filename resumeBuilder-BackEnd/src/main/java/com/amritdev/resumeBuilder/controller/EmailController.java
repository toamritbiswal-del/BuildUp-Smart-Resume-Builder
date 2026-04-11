package com.amritdev.resumeBuilder.controller;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.amritdev.resumeBuilder.service.EmailService;

import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
@Slf4j
public class EmailController {

    private final EmailService emailService;

    @PostMapping(value = "/send-resume-by-email", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> sendResumeByEmail(@RequestPart("recipient") String recipient,
            @RequestPart("subject") String subject,
            @RequestPart("message") String message, @RequestPart("pdfFile") MultipartFile pdfFile,
            Authentication authentication) throws MessagingException, IOException {
        Map<String, Object> response = new HashMap<>();
        if (Objects.isNull(recipient) || Objects.isNull(subject) || Objects.isNull(message)
                || Objects.isNull(pdfFile)) {
            response.put("success", false);
            response.put("message", "Please provide all the required fields");
            return ResponseEntity.badRequest().body(response);
        }
        byte[] pdfBytes = pdfFile.getBytes();
        String fileName = Objects.isNull(pdfFile.getOriginalFilename()) ? "resume.pdf" : pdfFile.getOriginalFilename();
        String emailSubject = Objects.isNull(subject) ? "Resume Application" : subject;
        String emailMessage = Objects.isNull(message) ? "Please find the attached resume for your consideration.    "
                : message;
        emailService.sendEmailWithAttachment(recipient, emailSubject, emailMessage, pdfBytes, fileName);
        response.put("message", "Test email sent successfully");
        return ResponseEntity.ok(response);
    }
}
