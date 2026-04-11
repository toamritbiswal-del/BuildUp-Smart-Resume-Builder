package com.amritdev.resumeBuilder.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.amritdev.resumeBuilder.document.Resume;
import com.amritdev.resumeBuilder.dto.AIAnalysisResponse;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AIService {

    @Value("${ai.gemini.api-key}")
    private String geminiApiKey;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=";

    public AIService(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public Resume parseResumeFromPdf(String rawText) {
        log.info("Requesting Gemini to parse unstructured resume text (length: {})", rawText.length());
        String prompt = "You are an expert resume parser. Extract the user's details from the exact following text and map it into a strictly formatted JSON object. "
                + "Do not use markdown blocks like ```json ... ```, just output the raw JSON directly. "
                + "The required JSON format should strictly mirror this Schema:\n"
                + "{\n"
                + "  \"profileInfo\": {\"fullName\": \"\", \"designation\": \"\", \"summary\": \"\"},\n"
                + "  \"contactInfo\": {\"email\": \"\", \"phone\": \"\", \"address\": \"\", \"linkedin\": \"\", \"github\": \"\", \"portfolioWebsite\": \"\"},\n"
                + "  \"education\": [{\"degree\": \"\", \"institution\": \"\", \"location\": \"\", \"startDate\": \"\", \"endDate\": \"\"}],\n"
                + "  \"workExperience\": [{\"role\": \"\", \"company\": \"\", \"startDate\": \"\", \"endDate\": \"\", \"description\": \"\", \"location\": \"\"}],\n"
                + "  \"skills\": [{\"name\": \"\", \"level\": \"Expert|Advanced|Intermediate|Beginner\"}],\n"
                + "  \"projects\": [{\"name\": \"\", \"description\": \"\", \"gitHubUrl\": \"\"}],\n"
                + "  \"certifications\": [{\"name\": \"\", \"issuer\": \"\", \"issueDate\": \"\"}],\n"
                + "  \"languages\": [{\"name\": \"\", \"proficiency\": \"Basic|Conversational|Fluent|Native\"}],\n"
                + "  \"interests\": [{\"name\": \"\"}]\n"
                + "}\n"
                + "If you cannot find information for a field, leave it empty. Extract it from the following text:\n\n"
                + rawText;

        try {
            String jsonResult = callGeminiApi(prompt);
            return objectMapper.readValue(jsonResult, Resume.class);
        } catch (Exception e) {
            log.error("Failed to parse resume with AI", e);
            throw new RuntimeException("AI Parsing failed: " + e.getMessage());
        }
    }

    public AIAnalysisResponse analyzeResumeVersusJD(String resumeText, String jobDescription) {
        log.info("Requesting Gemini to analyze resume against JD");
        String prompt = "You are an expert ATS scorer and career coach. I am providing my Resume and a Target Job Description. "
                + "Please analyze the match and return a strictly formatted JSON object. "
                + "Do not use markdown blocks like ```json ... ```, just output the raw JSON directly.\n"
                + "Required Schema:\n"
                + "{\n"
                + "  \"atsScore\": <integer 0-100>,\n"
                + "  \"missingSkills\": [\"Skill 1\", \"Skill 2\"...],\n"
                + "  \"recommendations\": [\n"
                + "    {\"section\": \"Experience\", \"originalText\": \"Did things\", \"suggestedText\": \"Achieved 20% growth by doing things\", \"reason\": \"Action verbs needed\"}\n"
                + "  ]\n"
                + "}\n"
                + "Job Description:\n" + jobDescription + "\n\n"
                + "Resume:\n" + resumeText;

        try {
            String jsonResult = callGeminiApi(prompt);
            return objectMapper.readValue(jsonResult, AIAnalysisResponse.class);
        } catch (Exception e) {
            log.error("Failed to analyze resume with AI", e);
            throw new RuntimeException("AI Analysis failed: " + e.getMessage());
        }
    }

    private String callGeminiApi(String prompt) {
        String url = GEMINI_API_URL + geminiApiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        requestBody.put("contents", List.of(content));
        
        // Enforce JSON output for Gemini 1.5 Flash
        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("responseMimeType", "application/json");
        requestBody.put("generationConfig", generationConfig);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        Map response = restTemplate.postForObject(url, entity, Map.class);
        
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> candidate = candidates.get(0);
            Map<String, Object> contentResult = (Map<String, Object>) candidate.get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) contentResult.get("parts");
            String text = (String) parts.get(0).get("text");
            // Sometimes Gemini still includes markdown blocks even when told not to.
            return text.replaceAll("(?s)```json(.*?)```", "$1").trim();
        } catch (Exception e) {
            log.error("Error extracting text from Gemini response payload: {}", response);
            throw new RuntimeException("Invalid response format from Gemini API");
        }
    }
}
