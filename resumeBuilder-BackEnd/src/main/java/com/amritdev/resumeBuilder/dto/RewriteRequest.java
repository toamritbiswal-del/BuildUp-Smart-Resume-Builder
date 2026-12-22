package com.amritdev.resumeBuilder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RewriteRequest {
    private String fieldLabel;
    private String originalText;
    private String careerTrack;
    private String targetRole;
    private String jobDescription;
    private String mode;
}
