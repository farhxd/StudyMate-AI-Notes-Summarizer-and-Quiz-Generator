package com.studymate.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.QuizDtos.*;
import com.studymate.model.*;
import com.studymate.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuizAttemptRepository attemptRepository;
    private final NoteRepository noteRepository;
    private final GeminiAiService geminiAiService;
    private final ObjectMapper objectMapper;

    public QuizService(
            QuizRepository quizRepository,
            QuestionRepository questionRepository,
            QuizAttemptRepository attemptRepository,
            NoteRepository noteRepository,
            GeminiAiService geminiAiService) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
        this.noteRepository = noteRepository;
        this.geminiAiService = geminiAiService;
        this.objectMapper = new ObjectMapper();
    }

    @Transactional
    public ClientQuizResponse generateQuiz(String userId, GenerateQuizRequest request) {
        Note note = noteRepository.findByIdAndUserId(request.getNoteId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found or access denied."));

        int count = request.getQuestionCount() != null ? request.getQuestionCount() : 5;

        List<GeminiAiService.RawQuizQuestion> rawQuestions = geminiAiService.generateGroundedQuiz(
                note.getTitle(),
                note.getSubject(),
                note.getRawText(),
                request.getDifficulty(),
                count
        );

        Quiz quiz = Quiz.builder()
                .note(note)
                .user(note.getUser())
                .title(note.getTitle() + " Practice Quiz")
                .difficulty(request.getDifficulty())
                .questionCount(rawQuestions.size())
                .build();

        quiz = quizRepository.save(quiz);

        List<Question> questions = new ArrayList<>();
        for (GeminiAiService.RawQuizQuestion raw : rawQuestions) {
            try {
                Question q = Question.builder()
                        .quiz(quiz)
                        .questionNumber(raw.questionNumber())
                        .questionText(raw.questionText())
                        .options(objectMapper.writeValueAsString(raw.options()))
                        .correctOptionIndex(raw.correctOptionIndex())
                        .explanation(raw.explanation())
                        .topicTag(raw.topicTag())
                        .build();
                questions.add(q);
            } catch (Exception e) {
                throw new RuntimeException("Failed to serialize question options", e);
            }
        }

        questionRepository.saveAll(questions);
        return getQuizForTaking(quiz.getId(), userId);
    }

    @Transactional(readOnly = true)
    public ClientQuizResponse getQuizForTaking(String quizId, String userId) {
        Quiz quiz = quizRepository.findByIdAndUserId(quizId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found or access denied."));

        List<Question> questions = questionRepository.findByQuizIdOrderByQuestionNumberAsc(quiz.getId());

        List<ClientQuestionDto> clientQuestions = questions.stream()
                .map(q -> {
                    List<String> optionsList;
                    try {
                        optionsList = objectMapper.readValue(q.getOptions(), new TypeReference<List<String>>() {});
                    } catch (Exception e) {
                        optionsList = Collections.emptyList();
                    }
                    return ClientQuestionDto.builder()
                            .id(q.getId())
                            .questionNumber(q.getQuestionNumber())
                            .questionText(q.getQuestionText())
                            .options(optionsList)
                            .topicTag(q.getTopicTag())
                            .build();
                })
                .collect(Collectors.toList());

        return ClientQuizResponse.builder()
                .id(quiz.getId())
                .noteId(quiz.getNote().getId())
                .title(quiz.getTitle())
                .difficulty(quiz.getDifficulty())
                .questionCount(quiz.getQuestionCount())
                .questions(clientQuestions)
                .createdAt(quiz.getCreatedAt())
                .build();
    }

    @Transactional
    public QuizResultResponse submitQuiz(String userId, SubmitQuizRequest request) {
        Quiz quiz = quizRepository.findByIdAndUserId(request.getQuizId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found or access denied."));

        List<Question> questions = questionRepository.findByQuizIdOrderByQuestionNumberAsc(quiz.getId());
        Map<String, Question> questionMap = questions.stream()
                .collect(Collectors.toMap(Question::getId, Function.identity()));

        int correctCount = 0;
        List<AnswerReviewDto> reviewList = new ArrayList<>();
        List<QuizAttemptAnswer> answersToSave = new ArrayList<>();

        for (SubmitAnswerDto answerDto : request.getAnswers()) {
            Question q = questionMap.get(answerDto.getQuestionId());
            if (q == null) continue;

            boolean isCorrect = q.getCorrectOptionIndex().equals(answerDto.getSelectedOptionIndex());
            if (isCorrect) {
                correctCount++;
            }

            List<String> optionsList;
            try {
                optionsList = objectMapper.readValue(q.getOptions(), new TypeReference<List<String>>() {});
            } catch (Exception e) {
                optionsList = Collections.emptyList();
            }

            reviewList.add(AnswerReviewDto.builder()
                    .questionId(q.getId())
                    .questionText(q.getQuestionText())
                    .options(optionsList)
                    .selectedOptionIndex(answerDto.getSelectedOptionIndex())
                    .correctOptionIndex(q.getCorrectOptionIndex())
                    .isCorrect(isCorrect)
                    .explanation(q.getExplanation())
                    .topicTag(q.getTopicTag())
                    .build());

            QuizAttemptAnswer attemptAnswer = QuizAttemptAnswer.builder()
                    .question(q)
                    .selectedOptionIndex(answerDto.getSelectedOptionIndex())
                    .isCorrect(isCorrect)
                    .questionText(q.getQuestionText())
                    .options(q.getOptions())
                    .correctOptionIndex(q.getCorrectOptionIndex())
                    .explanation(q.getExplanation())
                    .topicTag(q.getTopicTag())
                    .build();
            answersToSave.add(attemptAnswer);
        }

        BigDecimal scorePercentage = questions.isEmpty()
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(correctCount)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(questions.size()), 2, RoundingMode.HALF_UP);

        QuizAttempt attempt = QuizAttempt.builder()
                .quiz(quiz)
                .user(quiz.getUser())
                .quizTitle(quiz.getTitle())
                .subject(quiz.getNote().getSubject())
                .difficulty(quiz.getDifficulty().name())
                .totalQuestions(questions.size())
                .correctAnswers(correctCount)
                .scorePercentage(scorePercentage)
                .timeSpentSeconds(request.getTimeSpentSeconds() != null ? request.getTimeSpentSeconds() : 60)
                .build();

        for (QuizAttemptAnswer ans : answersToSave) {
            ans.setAttempt(attempt);
            attempt.getAnswers().add(ans);
        }

        attempt = attemptRepository.save(attempt);

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .quizId(quiz.getId())
                .quizTitle(attempt.getQuizTitle())
                .subject(attempt.getSubject())
                .difficulty(attempt.getDifficulty())
                .totalQuestions(attempt.getTotalQuestions())
                .correctAnswers(attempt.getCorrectAnswers())
                .scorePercentage(attempt.getScorePercentage())
                .timeSpentSeconds(attempt.getTimeSpentSeconds())
                .completedAt(attempt.getCompletedAt())
                .answers(reviewList)
                .build();
    }

    @Transactional(readOnly = true)
    public List<QuizHistoryItemDto> getUserQuizHistory(String userId) {
        return attemptRepository.findByUserIdOrderByCompletedAtDesc(userId).stream()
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
    }

    @Transactional(readOnly = true)
    public QuizResultResponse getQuizAttemptDetails(String attemptId, String userId) {
        QuizAttempt attempt = attemptRepository.findByIdAndUserId(attemptId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found or access denied."));

        List<AnswerReviewDto> answers = attempt.getAnswers().stream()
                .map(a -> {
                    List<String> optionsList;
                    try {
                        optionsList = objectMapper.readValue(a.getOptions(), new TypeReference<List<String>>() {});
                    } catch (Exception e) {
                        optionsList = Collections.emptyList();
                    }
                    return AnswerReviewDto.builder()
                            .questionId(a.getQuestion().getId())
                            .questionText(a.getQuestionText())
                            .options(optionsList)
                            .selectedOptionIndex(a.getSelectedOptionIndex())
                            .correctOptionIndex(a.getCorrectOptionIndex())
                            .isCorrect(a.getIsCorrect())
                            .explanation(a.getExplanation())
                            .topicTag(a.getTopicTag())
                            .build();
                })
                .collect(Collectors.toList());

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .quizId(attempt.getQuiz().getId())
                .quizTitle(attempt.getQuizTitle())
                .subject(attempt.getSubject())
                .difficulty(attempt.getDifficulty())
                .totalQuestions(attempt.getTotalQuestions())
                .correctAnswers(attempt.getCorrectAnswers())
                .scorePercentage(attempt.getScorePercentage())
                .timeSpentSeconds(attempt.getTimeSpentSeconds())
                .completedAt(attempt.getCompletedAt())
                .answers(answers)
                .build();
    }
}
