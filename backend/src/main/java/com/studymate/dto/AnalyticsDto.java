package com.studymate.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class AnalyticsDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScoreTrendPoint {
        private String date;
        private Double score;
        private String title;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SubjectDistribution {
        private String subject;
        private Long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WeakTopicDto {
        private String topic;
        private Long incorrectCount;
        private Long totalCount;
        private Double accuracy;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DashboardAnalyticsResponse {
        private Long totalNotes;
        private Long totalQuizzesTaken;
        private Double averageScorePercentage;
        private Long studyTimeMinutes;
        private List<ScoreTrendPoint> scoreTrend;
        private List<SubjectDistribution> subjectDistribution;
        private List<QuizDtos.QuizHistoryItemDto> recentQuizzes;
        private List<QuizDtos.QuizHistoryItemDto> recentAttempts;
        private List<NoteDtos.NoteResponse> recentNotes;
        private List<WeakTopicDto> weakTopics;
    }
}
