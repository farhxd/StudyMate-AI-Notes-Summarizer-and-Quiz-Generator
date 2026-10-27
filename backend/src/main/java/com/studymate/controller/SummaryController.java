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
    public ResponseEntity<SummaryResponse> generateSummary(
            Authentication authentication,
            @Valid @RequestBody GenerateSummaryRequest request) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(summaryService.generateSummary(userId, request));
    }

    @GetMapping("/note/{noteId}")
    public ResponseEntity<List<SummaryResponse>> getSummariesForNote(
            Authentication authentication,
            @PathVariable("noteId") String noteId) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(summaryService.getSummariesForNote(noteId, userId));
    }
}
