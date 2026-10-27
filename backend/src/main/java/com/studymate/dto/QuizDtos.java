package com.studymate.dto;

import com.studymate.model.QuizDifficulty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public class QuizDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GenerateQuizRequest {
        @NotBlank(message = "Note ID is required")
        private String noteId;

        @NotNull(message = "Difficulty is required")
        private QuizDifficulty difficulty;

        @Min(value = 3, message = "Quiz must have at least 3 questions")
        @Max(value = 15, message = "Quiz cannot exceed 15 questions")
        private Integer questionCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClientQuestionDto {
        private String id;
        private Integer questionNumber;
        private String questionText;
        private List<String> options;
        private String topicTag;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClientQuizResponse {
        private String id;
        private String noteId;
        private String title;
        private QuizDifficulty difficulty;
        private Integer questionCount;
        private List<ClientQuestionDto> questions;
        private OffsetDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmitAnswerDto {
        private String questionId;
        private Integer selectedOptionIndex;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmitQuizRequest {
        @NotBlank(message = "Quiz ID is required")
        private String quizId;

        @NotNull(message = "Answers list is required")
        private List<SubmitAnswerDto> answers;

        private Integer timeSpentSeconds;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AnswerReviewDto {
        private String questionId;
        private String questionText;
        private List<String> options;
        private Integer selectedOptionIndex;
        private Integer correctOptionIndex;
        private Boolean isCorrect;
        private String explanation;
        private String topicTag;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuizResultResponse {
        private String attemptId;
        private String quizId;
        private String quizTitle;
        private String subject;
        private String difficulty;
        private Integer totalQuestions;
        private Integer correctAnswers;
        private BigDecimal scorePercentage;
        private Integer timeSpentSeconds;
        private OffsetDateTime completedAt;
        private List<AnswerReviewDto> answers;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuizHistoryItemDto {
        private String id;
        private String quizId;
        private String quizTitle;
        private String subject;
        private String difficulty;
        private Integer totalQuestions;
        private Integer correctAnswers;
        private BigDecimal scorePercentage;
        private Integer timeSpentSeconds;
        private OffsetDateTime completedAt;
    }
}
