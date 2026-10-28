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
    public ResponseEntity<java.util.Map<String, Object>> generateQuiz(
            Authentication authentication,
            @Valid @RequestBody GenerateQuizRequest request) {
        String userId = (String) authentication.getPrincipal();
        ClientQuizResponse quiz = quizService.generateQuiz(userId, request);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("quiz", quiz);
        response.put("questionCount", quiz.getQuestionCount());
        response.put("id", quiz.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/take")
    public ResponseEntity<java.util.Map<String, Object>> getQuizForTaking(
            Authentication authentication,
            @PathVariable("id") String id) {
        String userId = (String) authentication.getPrincipal();
        ClientQuizResponse quiz = quizService.getQuizForTaking(id, userId);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("quiz", quiz);
        response.put("noteTitle", quiz.getTitle());
        response.put("title", quiz.getTitle());
        response.put("difficulty", quiz.getDifficulty());
        response.put("questionCount", quiz.getQuestionCount());
        response.put("questions", quiz.getQuestions());
        response.put("id", quiz.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/submit")
    public ResponseEntity<java.util.Map<String, Object>> submitQuiz(
            Authentication authentication,
            @Valid @RequestBody SubmitQuizRequest request) {
        String userId = (String) authentication.getPrincipal();
        QuizResultResponse attempt = quizService.submitQuiz(userId, request);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("attempt", attempt);
        response.put("attemptId", attempt.getAttemptId());
        response.put("id", attempt.getAttemptId());
        response.put("scorePercentage", attempt.getScorePercentage());
        return ResponseEntity.ok(response);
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
