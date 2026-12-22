package com.amritdev.resumeBuilder.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateResumeRequest {
    @NotBlank(message = "Title is required")
    private String title;
    private String careerTrack;
    private String targetRole;
    private String targetCompany;
    private String jobDescription;
}
