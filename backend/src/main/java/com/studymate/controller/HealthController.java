package com.studymate.controller;

import com.studymate.service.GeminiAiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final GeminiAiService geminiAiService;

    public HealthController(GeminiAiService geminiAiService) {
        this.geminiAiService = geminiAiService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHealth() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "timestamp", OffsetDateTime.now(),
                "service", "StudyMate AI Spring Boot Engine",
                "framework", "Spring Boot 3.3.4 (Java 21 LTS)",
                "database", "PostgreSQL",
                "geminiConfigured", geminiAiService.isConfigured(),
                "geminiModel", geminiAiService.getModelName(),
                "version", "1.0.0-college-production"
        ));
    }
}
