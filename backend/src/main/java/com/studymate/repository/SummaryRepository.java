package com.studymate.repository;

import com.studymate.model.Summary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SummaryRepository extends JpaRepository<Summary, String> {
    List<Summary> findByNoteIdOrderByCreatedAtDesc(String noteId);
    Optional<Summary> findByIdAndUserId(String id, String userId);
}
