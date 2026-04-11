package com.amritdev.resumeBuilder.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.amritdev.resumeBuilder.service.TemplateService;
import com.amritdev.resumeBuilder.utl.AppConstants;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping(AppConstants.TEMPLATE_CONTROLLER)
public class TemplateController {

    private final TemplateService templateService;

    @GetMapping
    public ResponseEntity<?> getTemplates(Authentication authentication) {
        Map<String, Object> response = templateService.getTemplates(authentication.getPrincipal());
        return ResponseEntity.ok(response);
    }

}
