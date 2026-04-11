package com.amritdev.resumeBuilder.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIAnalysisResponse {

    private int atsScore;
    private List<String> missingSkills;
    private List<Recommendation> recommendations;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Recommendation {
        private String section; // e.g., "Experience", "Summary"
        private String originalText;
        private String suggestedText;
        private String reason;
    }
}
