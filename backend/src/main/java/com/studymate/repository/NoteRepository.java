package com.studymate.repository;

import com.studymate.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoteRepository extends JpaRepository<Note, String> {
    List<Note> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<Note> findByIdAndUserId(String id, String userId);
    long countByUserId(String userId);
}
