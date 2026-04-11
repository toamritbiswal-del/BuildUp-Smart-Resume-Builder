package com.amritdev.resumeBuilder.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.AIAnalysisRequest;
import com.amritdev.resumeBuilder.dto.AIAnalysisResponse;
import com.amritdev.resumeBuilder.service.AIService;
import com.amritdev.resumeBuilder.service.PdfService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Slf4j
public class AIController {

    private final AIService aiService;
    private final PdfService pdfService;

    @PostMapping("/parse-pdf")
    public ResponseEntity<?> parsePdfResume(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty() || !file.getOriginalFilename().endsWith(".pdf")) {
                return ResponseEntity.badRequest().body("Invalid file or not a PDF");
            }
            String extractedText = pdfService.extractTextFromPdf(file);
            if (extractedText == null || extractedText.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("No readable text found in PDF");
            }
            Resume parsedResume = aiService.parseResumeFromPdf(extractedText);
            return ResponseEntity.ok(parsedResume);
        } catch (Exception e) {
            log.error("Error parsing pdf", e);
            return ResponseEntity.badRequest().body("Failed to parse PDF: " + e.getMessage());
        }
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeResume(@RequestBody AIAnalysisRequest request) {
        try {
            if (request.getResumeText() == null || request.getJobDescription() == null) {
                return ResponseEntity.badRequest().body("Resume text and JD are required");
            }
            AIAnalysisResponse response = aiService.analyzeResumeVersusJD(request.getResumeText(), request.getJobDescription());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error analyzing resume", e);
            return ResponseEntity.badRequest().body("Failed to analyze resume: " + e.getMessage());
        }
    }
}
