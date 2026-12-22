package com.amritdev.resumeBuilder.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RewriteResponse {
    private String originalText;
    private String rewrittenText;
    private List<String> removedItems;
    private List<String> addedOrImproved;
    private String rationale;
    private Integer originalWordCount;
    private Integer rewrittenWordCount;
}
