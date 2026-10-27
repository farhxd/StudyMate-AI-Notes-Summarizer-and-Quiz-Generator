package com.studymate.controller;

import com.studymate.dto.AnalyticsDto.DashboardAnalyticsResponse;
import com.studymate.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardAnalyticsResponse> getDashboardAnalytics(Authentication authentication) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(analyticsService.getDashboardAnalytics(userId));
    }
}
