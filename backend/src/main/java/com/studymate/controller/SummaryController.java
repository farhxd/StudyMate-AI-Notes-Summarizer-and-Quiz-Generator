package com.studymate.controller;

import com.studymate.dto.SummaryDtos.*;
import com.studymate.service.SummaryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/summaries")
public class SummaryController {

    private final SummaryService summaryService;

    public SummaryController(SummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @PostMapping("/generate")
    public ResponseEntity<java.util.Map<String, Object>> generateSummary(
            Authentication authentication,
            @Valid @RequestBody GenerateSummaryRequest request) {
        String userId = (String) authentication.getPrincipal();
        SummaryResponse summary = summaryService.generateSummary(userId, request);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("summary", summary);
        response.put("id", summary.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/note/{noteId}")
    public ResponseEntity<List<SummaryResponse>> getSummariesForNote(
            Authentication authentication,
            @PathVariable("noteId") String noteId) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(summaryService.getSummariesForNote(noteId, userId));
    }
}
