package com.amritdev.resumeBuilder.controller;

import java.io.IOException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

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

    private static final long MAX_PDF_BYTES = 10 * 1024 * 1024;
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final EmailService emailService;

    @PostMapping(value = "/send-resume-by-email", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> sendResumeByEmail(@RequestPart("recipient") String recipient,
            @RequestPart("subject") String subject,
            @RequestPart("message") String message, @RequestPart("pdfFile") MultipartFile pdfFile,
            Authentication authentication) throws MessagingException, IOException {
        Map<String, Object> response = new HashMap<>();
        if (Objects.isNull(recipient) || recipient.isBlank() || !EMAIL_PATTERN.matcher(recipient.trim()).matches()) {
            response.put("success", false);
            response.put("message", "Please provide a valid recipient email address");
            return ResponseEntity.badRequest().body(response);
        }
        if (Objects.isNull(pdfFile) || pdfFile.isEmpty()) {
            response.put("success", false);
            response.put("message", "Please attach a PDF resume file");
            return ResponseEntity.badRequest().body(response);
        }
        if (pdfFile.getSize() > MAX_PDF_BYTES) {
            response.put("success", false);
            response.put("message", "PDF file must be 10MB or smaller");
            return ResponseEntity.badRequest().body(response);
        }
        String originalFilename = pdfFile.getOriginalFilename();
        String contentType = pdfFile.getContentType();
        boolean isPdfName = originalFilename != null && originalFilename.toLowerCase(Locale.ROOT).endsWith(".pdf");
        boolean isPdfType = contentType == null || "application/pdf".equalsIgnoreCase(contentType);
        if (!isPdfName || !isPdfType) {
            response.put("success", false);
            response.put("message", "Only PDF attachments are allowed");
            return ResponseEntity.badRequest().body(response);
        }
        byte[] pdfBytes = pdfFile.getBytes();
        String fileName = originalFilename;
        String emailSubject = (subject == null || subject.isBlank()) ? "Resume Application" : subject.trim();
        String emailMessage = (message == null || message.isBlank())
                ? "Please find the attached resume for your consideration."
                : message.trim();
        emailService.sendEmailWithAttachment(recipient.trim(), emailSubject, emailMessage, pdfBytes, fileName);
        response.put("success", true);
        response.put("message", "Email sent successfully");
        return ResponseEntity.ok(response);
    }
}
