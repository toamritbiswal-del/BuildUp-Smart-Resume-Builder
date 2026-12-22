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
import com.amritdev.resumeBuilder.dto.RewriteRequest;
import com.amritdev.resumeBuilder.dto.RewriteResponse;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AIService {

    @Value("${ai.gemini.api-key}")
    private String geminiApiKey;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    @Value("${ai.gemini.fallback-model:gemini-3.5-flash}")
    private String geminiFallbackModel;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private static final String GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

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

    public RewriteResponse rewriteAndTrimField(RewriteRequest request) {
        String original = request.getOriginalText() == null ? "" : request.getOriginalText().trim();
        String fieldLabel = request.getFieldLabel() == null || request.getFieldLabel().isBlank()
                ? "Resume Section"
                : request.getFieldLabel().trim();
        String mode = request.getMode() == null || request.getMode().isBlank()
                ? "trim_and_improve"
                : request.getMode().trim();

        String modeGuidance = switch (mode) {
            case "concise" -> "Prioritize aggressive trimming: cut filler, repetition, and wordiness by roughly 25-45% while preserving every factual achievement and keyword.";
            case "ats_impact" -> "Prioritize ATS clarity and strong action verbs: tighten phrasing, lead with impact verbs, and naturally align terminology to the target role/JD where truthful.";
            default -> "Balance trimming and rewriting: remove unnecessary or redundant words, replace passive/weak phrasing with crisp action verbs, and improve ATS readability.";
        };

        StringBuilder context = new StringBuilder();
        if (request.getCareerTrack() != null && !request.getCareerTrack().isBlank()) {
            context.append("Candidate Track: ").append(request.getCareerTrack()).append("\n");
        }
        if (request.getTargetRole() != null && !request.getTargetRole().isBlank()) {
            context.append("Target Role: ").append(request.getTargetRole()).append("\n");
        }
        if (request.getJobDescription() != null && !request.getJobDescription().isBlank()) {
            String jdSnippet = request.getJobDescription().trim();
            if (jdSnippet.length() > 1500) {
                jdSnippet = jdSnippet.substring(0, 1500);
            }
            context.append("Target Job Description Snippet:\n").append(jdSnippet).append("\n");
        }

        String prompt = "You are a senior resume editor and ATS optimization specialist. "
                + "Trim unnecessary/redundant words and rewrite the following resume field cleanly. "
                + "STRICT RULES:\n"
                + "1. NEVER fabricate metrics, percentages, tools, companies, or experience that are not in the original text.\n"
                + "2. Remove filler words, passive openings ('responsible for', 'helped with', 'worked on'), clichés, and repetition.\n"
                + "3. Use clear, concise, strong action-oriented wording suitable for ATS parsers and recruiters.\n"
                + "4. " + modeGuidance + "\n"
                + "5. Output raw JSON only (no markdown fences) matching this exact schema:\n"
                + "{\n"
                + "  \"rewrittenText\": \"<polished trimmed text>\",\n"
                + "  \"removedItems\": [\"<removed redundant/weak phrase 1>\", \"<phrase 2>\"],\n"
                + "  \"addedOrImproved\": [\"<improved action verb or sharper wording 1>\", \"<item 2>\"],\n"
                + "  \"rationale\": \"<1-2 concise sentences explaining how this improves clarity and ATS impact>\"\n"
                + "}\n\n"
                + "Field: " + fieldLabel + "\n"
                + context
                + "Original Text:\n" + original;

        try {
            log.info("Requesting Gemini to trim and rewrite field: {}", fieldLabel);
            String jsonResult = callGeminiApi(prompt);
            RewriteResponse response = objectMapper.readValue(jsonResult, RewriteResponse.class);
            response.setOriginalText(original);
            String rewritten = response.getRewrittenText() == null ? original : response.getRewrittenText().trim();
            response.setRewrittenText(rewritten);
            if (response.getRemovedItems() == null) {
                response.setRemovedItems(List.of());
            }
            if (response.getAddedOrImproved() == null) {
                response.setAddedOrImproved(List.of());
            }
            response.setOriginalWordCount(countWords(original));
            response.setRewrittenWordCount(countWords(rewritten));
            return response;
        } catch (Exception e) {
            log.error("Failed to rewrite resume field with AI", e);
            throw new RuntimeException("AI rewrite failed: " + e.getMessage());
        }
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) {
            return 0;
        }
        return text.trim().split("\\s+").length;
    }

    private String callGeminiApi(String prompt) {
        try {
            return invokeGeminiModel(geminiModel, prompt);
        } catch (org.springframework.web.client.HttpStatusCodeException ex) {
            int code = ex.getStatusCode().value();
            if ((code == 503 || code == 429) && hasFallback()) {
                log.warn("Gemini model {} returned {}. Retrying with fallback model {}", geminiModel, code,
                        geminiFallbackModel);
                return invokeGeminiModel(geminiFallbackModel, prompt);
            }
            throw ex;
        } catch (org.springframework.web.client.ResourceAccessException ex) {
            if (hasFallback()) {
                log.warn("Gemini model {} timed out / unreachable. Retrying with fallback model {}", geminiModel,
                        geminiFallbackModel);
                return invokeGeminiModel(geminiFallbackModel, prompt);
            }
            throw ex;
        }
    }

    private boolean hasFallback() {
        return geminiFallbackModel != null && !geminiFallbackModel.isBlank()
                && !geminiFallbackModel.equals(geminiModel);
    }

    private String invokeGeminiModel(String model, String prompt) {
        String url = GEMINI_API_BASE_URL + model + ":generateContent";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);

        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        requestBody.put("contents", List.of(content));

        // Enforce JSON output
        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("responseMimeType", "application/json");
        requestBody.put("generationConfig", generationConfig);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        Map response = restTemplate.postForObject(url, entity, Map.class);
        if (response == null) {
            throw new RuntimeException("Empty response from Gemini API");
        }

        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> candidate = candidates.get(0);
            Map<String, Object> contentResult = (Map<String, Object>) candidate.get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) contentResult.get("parts");
            String text = (String) parts.get(0).get("text");
            // Sometimes Gemini still includes markdown blocks even when told not to.
            return text.replaceAll("(?s)```json(.*?)```", "$1").trim();
        } catch (Exception e) {
            log.error("Error extracting text from Gemini response payload");
            throw new RuntimeException("Invalid response format from Gemini API");
        }
    }
}
