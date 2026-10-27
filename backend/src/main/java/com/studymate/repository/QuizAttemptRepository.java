package com.studymate.repository;

import com.studymate.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, String> {
    List<QuizAttempt> findByUserIdOrderByCompletedAtDesc(String userId);
    Optional<QuizAttempt> findByIdAndUserId(String id, String userId);
}
