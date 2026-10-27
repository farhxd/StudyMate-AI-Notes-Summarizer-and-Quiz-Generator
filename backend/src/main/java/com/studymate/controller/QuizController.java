package com.studymate.controller;

import com.studymate.dto.QuizDtos.*;
import com.studymate.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping("/generate")
    public ResponseEntity<ClientQuizResponse> generateQuiz(
            Authentication authentication,
            @Valid @RequestBody GenerateQuizRequest request) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(quizService.generateQuiz(userId, request));
    }

    @GetMapping("/{id}/take")
    public ResponseEntity<ClientQuizResponse> getQuizForTaking(
            Authentication authentication,
            @PathVariable("id") String id) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(quizService.getQuizForTaking(id, userId));
    }

    @PostMapping("/submit")
    public ResponseEntity<QuizResultResponse> submitQuiz(
            Authentication authentication,
            @Valid @RequestBody SubmitQuizRequest request) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(quizService.submitQuiz(userId, request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<QuizHistoryItemDto>> getQuizHistory(Authentication authentication) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(quizService.getUserQuizHistory(userId));
    }

    @GetMapping("/attempts/{attemptId}")
    public ResponseEntity<QuizResultResponse> getQuizAttemptDetails(
            Authentication authentication,
            @PathVariable("attemptId") String attemptId) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(quizService.getQuizAttemptDetails(attemptId, userId));
    }
}
