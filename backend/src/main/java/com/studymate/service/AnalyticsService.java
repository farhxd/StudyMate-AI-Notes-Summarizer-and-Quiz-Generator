package com.studymate.service;

import com.studymate.dto.AnalyticsDto.*;
import com.studymate.dto.NoteDtos;
import com.studymate.dto.QuizDtos.QuizHistoryItemDto;
import com.studymate.model.Note;
import com.studymate.model.QuizAttempt;
import com.studymate.repository.NoteRepository;
import com.studymate.repository.QuizAttemptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final NoteRepository noteRepository;
    private final QuizAttemptRepository attemptRepository;

    public AnalyticsService(NoteRepository noteRepository, QuizAttemptRepository attemptRepository) {
        this.noteRepository = noteRepository;
        this.attemptRepository = attemptRepository;
    }

    @Transactional(readOnly = true)
    public DashboardAnalyticsResponse getDashboardAnalytics(String userId) {
        List<Note> notes = noteRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<QuizAttempt> attempts = attemptRepository.findByUserIdOrderByCompletedAtDesc(userId);

        long totalNotes = notes.size();
        long totalQuizzesTaken = attempts.size();

        double averageScore = attempts.isEmpty()
                ? 0.0
                : attempts.stream()
                .mapToDouble(a -> a.getScorePercentage().doubleValue())
                .average()
                .orElse(0.0);

        long studyTimeMinutes = attempts.stream()
                .mapToLong(QuizAttempt::getTimeSpentSeconds)
                .sum() / 60;

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d");
        List<QuizAttempt> chronologicalAttempts = new ArrayList<>(attempts);
        Collections.reverse(chronologicalAttempts); // Chronological order
        List<ScoreTrendPoint> trendPoints = chronologicalAttempts.stream()
                .limit(10)
                .map(a -> ScoreTrendPoint.builder()
                        .date(a.getCompletedAt().format(formatter))
                        .score(a.getScorePercentage().doubleValue())
                        .title(a.getQuizTitle())
                        .build())
                .collect(Collectors.toList());

        Map<String, Long> subjectCounts = notes.stream()
                .collect(Collectors.groupingBy(Note::getSubject, Collectors.counting()));

        List<SubjectDistribution> subjectDistribution = subjectCounts.entrySet().stream()
                .map(e -> SubjectDistribution.builder()
                        .subject(e.getKey())
                        .count(e.getValue())
                        .build())
                .sorted(Comparator.comparing(SubjectDistribution::getCount).reversed())
                .collect(Collectors.toList());

        List<QuizHistoryItemDto> recentQuizzes = attempts.stream()
                .limit(5)
                .map(att -> QuizHistoryItemDto.builder()
                        .id(att.getId())
                        .quizId(att.getQuiz().getId())
                        .quizTitle(att.getQuizTitle())
                        .subject(att.getSubject())
                        .difficulty(att.getDifficulty())
                        .totalQuestions(att.getTotalQuestions())
                        .correctAnswers(att.getCorrectAnswers())
                        .scorePercentage(att.getScorePercentage())
                        .timeSpentSeconds(att.getTimeSpentSeconds())
                        .completedAt(att.getCompletedAt())
                        .build())
                .collect(Collectors.toList());

        List<NoteDtos.NoteResponse> recentNotes = notes.stream()
                .limit(5)
                .map(n -> NoteDtos.NoteResponse.builder()
                        .id(n.getId())
                        .userId(n.getUser().getId())
                        .title(n.getTitle())
                        .subject(n.getSubject())
                        .fileName(n.getFileName())
                        .fileType(n.getFileType())
                        .fileSizeBytes(n.getFileSizeBytes())
                        .rawText(n.getRawText())
                        .wordCount(n.getWordCount())
                        .processingStatus(n.getProcessingStatus())
                        .statusMessage(n.getStatusMessage())
                        .createdAt(n.getCreatedAt())
                        .updatedAt(n.getUpdatedAt())
                        .build())
                .collect(Collectors.toList());

        return DashboardAnalyticsResponse.builder()
                .totalNotes(totalNotes)
                .totalQuizzesTaken(totalQuizzesTaken)
                .averageScorePercentage(Math.round(averageScore * 10.0) / 10.0)
                .studyTimeMinutes(studyTimeMinutes)
                .scoreTrend(trendPoints)
                .subjectDistribution(subjectDistribution)
                .recentQuizzes(recentQuizzes)
                .recentAttempts(recentQuizzes)
                .recentNotes(recentNotes)
                .weakTopics(Collections.emptyList())
                .build();
    }
}
