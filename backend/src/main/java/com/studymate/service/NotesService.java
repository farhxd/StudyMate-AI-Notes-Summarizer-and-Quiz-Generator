package com.studymate.service;

import com.studymate.dto.NoteDtos.*;
import com.studymate.model.Note;
import com.studymate.model.ProcessingStatus;
import com.studymate.model.User;
import com.studymate.repository.NoteRepository;
import com.studymate.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotesService {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;
    private final PdfExtractionService pdfExtractionService;

    public NotesService(
            NoteRepository noteRepository,
            UserRepository userRepository,
            PdfExtractionService pdfExtractionService) {
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
        this.pdfExtractionService = pdfExtractionService;
    }

    @Transactional
    public NoteResponse createNote(String userId, CreateNoteRequest request) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String rawText = "";
        long fileSizeBytes = 0;
        String warning = null;
        String fileType = StringUtils.hasText(request.getFileType()) ? request.getFileType().toLowerCase() : "text";

        if ("pdf".equals(fileType)) {
            if (!StringUtils.hasText(request.getFileBase64())) {
                throw new IllegalArgumentException("PDF file payload is missing.");
            }
            PdfExtractionService.ExtractionResult result = pdfExtractionService.extractFromBase64(request.getFileBase64());
            rawText = result.getText();
            warning = result.getWarning();
            fileSizeBytes = request.getFileBase64().length() * 3L / 4L;
        } else {
            if (!StringUtils.hasText(request.getText())) {
                throw new IllegalArgumentException("Note text content cannot be blank.");
            }
            rawText = pdfExtractionService.cleanText(request.getText());
            fileSizeBytes = rawText.getBytes().length;
        }

        if (rawText.length() < 20) {
            throw new IllegalArgumentException("Content too short. Please provide at least 20 characters of study notes.");
        }

        int wordCount = rawText.split("\\s+").length;

        Note note = Note.builder()
                .user(user)
                .title(request.getTitle().trim())
                .subject(request.getSubject().trim())
                .fileName(request.getFileName())
                .fileType(fileType)
                .fileSizeBytes(fileSizeBytes)
                .rawText(rawText)
                .wordCount(wordCount)
                .processingStatus(ProcessingStatus.READY)
                .statusMessage(warning)
                .build();

        note = noteRepository.save(note);
        return mapToResponse(note);
    }

    @Transactional(readOnly = true)
    public List<NoteResponse> getUserNotes(String userId) {
        return noteRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public NoteResponse getNoteById(String noteId, String userId) {
        Note note = noteRepository.findByIdAndUserId(noteId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found or access denied."));
        return mapToResponse(note);
    }

    @Transactional
    public void deleteNote(String noteId, String userId) {
        Note note = noteRepository.findByIdAndUserId(noteId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found or access denied."));
        noteRepository.delete(note);
    }

    public NoteResponse mapToResponse(Note note) {
        return NoteResponse.builder()
                .id(note.getId())
                .userId(note.getUser().getId())
                .title(note.getTitle())
                .subject(note.getSubject())
                .fileName(note.getFileName())
                .fileType(note.getFileType())
                .fileSizeBytes(note.getFileSizeBytes())
                .rawText(note.getRawText())
                .wordCount(note.getWordCount())
                .processingStatus(note.getProcessingStatus())
                .statusMessage(note.getStatusMessage())
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .build();
    }
}
