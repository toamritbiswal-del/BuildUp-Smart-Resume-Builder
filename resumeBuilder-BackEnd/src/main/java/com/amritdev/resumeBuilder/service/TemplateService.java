package com.amritdev.resumeBuilder.service;

import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.utl.AppConstants;

import java.util.ArrayList;
import java.util.HashMap;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TemplateService {

    private final AuthService authService;

    public Map<String, Object> getTemplates(Object principal) {
        AuthResponse authResponse = authService.getProfile(principal);
        List<String> activeTemplates = new ArrayList<>();

        Boolean isPremiumUser = authResponse.getSubscriptionPlan().equals(AppConstants.PREMIUM);
        if (isPremiumUser) {
            activeTemplates = List.of("template1", "template2", "template3");
        } else {
            activeTemplates = List.of("template1");
        }
        Map<String, Object> restrictions = new HashMap<>();
        restrictions.put("activeTemplates", activeTemplates);
        restrictions.put("isPremiumUser", isPremiumUser);
        restrictions.put("allTemplates", List.of("template1", "template2", "template3"));
        restrictions.put("subscriptionPlan", authResponse.getSubscriptionPlan());
        return restrictions;
    }
}
