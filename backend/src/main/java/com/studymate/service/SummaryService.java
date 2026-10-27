package com.studymate.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.SummaryDtos.*;
import com.studymate.model.Note;
import com.studymate.model.Summary;
import com.studymate.repository.NoteRepository;
import com.studymate.repository.SummaryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SummaryService {

    private final SummaryRepository summaryRepository;
    private final NoteRepository noteRepository;
    private final GeminiAiService geminiAiService;
    private final ObjectMapper objectMapper;

    public SummaryService(
            SummaryRepository summaryRepository,
            NoteRepository noteRepository,
            GeminiAiService geminiAiService) {
        this.summaryRepository = summaryRepository;
        this.noteRepository = noteRepository;
        this.geminiAiService = geminiAiService;
        this.objectMapper = new ObjectMapper();
    }

    @Transactional
    public SummaryResponse generateSummary(String userId, GenerateSummaryRequest request) {
        Note note = noteRepository.findByIdAndUserId(request.getNoteId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found or access denied."));

        SummaryResponse generated = geminiAiService.generateAcademicSummary(
                note.getTitle(),
                note.getSubject(),
                note.getRawText(),
                request.getMode()
        );

        try {
            Summary summary = Summary.builder()
                    .note(note)
                    .user(note.getUser())
                    .mode(request.getMode())
                    .executiveSummary(generated.getExecutiveSummary())
                    .keyConcepts(objectMapper.writeValueAsString(generated.getKeyConcepts()))
                    .importantDefinitions(objectMapper.writeValueAsString(generated.getImportantDefinitions()))
                    .formulasAndTerms(objectMapper.writeValueAsString(generated.getFormulasAndTerms()))
                    .examTakeaways(objectMapper.writeValueAsString(generated.getExamTakeaways()))
                    .quickRevision(generated.getQuickRevision())
                    .limitationsNote(generated.getLimitationsNote())
                    .modelUsed(generated.getModelUsed())
                    .build();

            summary = summaryRepository.save(summary);
            return mapToResponse(summary);
        } catch (Exception e) {
            throw new RuntimeException("Failed to save summary to database.", e);
        }
    }

    @Transactional(readOnly = true)
    public List<SummaryResponse> getSummariesForNote(String noteId, String userId) {
        Note note = noteRepository.findByIdAndUserId(noteId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found or access denied."));

        return summaryRepository.findByNoteIdOrderByCreatedAtDesc(note.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public SummaryResponse mapToResponse(Summary s) {
        try {
            List<KeyConceptDto> keyConcepts = objectMapper.readValue(
                    s.getKeyConcepts(), new TypeReference<List<KeyConceptDto>>() {});
            List<DefinitionItemDto> definitions = objectMapper.readValue(
                    s.getImportantDefinitions(), new TypeReference<List<DefinitionItemDto>>() {});
            List<FormulaOrTermDto> formulas = objectMapper.readValue(
                    s.getFormulasAndTerms(), new TypeReference<List<FormulaOrTermDto>>() {});
            List<String> takeaways = objectMapper.readValue(
                    s.getExamTakeaways(), new TypeReference<List<String>>() {});

            return SummaryResponse.builder()
                    .id(s.getId())
                    .noteId(s.getNote().getId())
                    .userId(s.getUser().getId())
                    .mode(s.getMode())
                    .executiveSummary(s.getExecutiveSummary())
                    .keyConcepts(keyConcepts)
                    .importantDefinitions(definitions)
                    .formulasAndTerms(formulas)
                    .examTakeaways(takeaways)
                    .quickRevision(s.getQuickRevision())
                    .limitationsNote(s.getLimitationsNote())
                    .modelUsed(s.getModelUsed())
                    .createdAt(s.getCreatedAt())
                    .build();
        } catch (Exception e) {
            return SummaryResponse.builder()
                    .id(s.getId())
                    .noteId(s.getNote().getId())
                    .userId(s.getUser().getId())
                    .mode(s.getMode())
                    .executiveSummary(s.getExecutiveSummary())
                    .keyConcepts(Collections.emptyList())
                    .importantDefinitions(Collections.emptyList())
                    .formulasAndTerms(Collections.emptyList())
                    .examTakeaways(Collections.emptyList())
                    .quickRevision(s.getQuickRevision())
                    .modelUsed(s.getModelUsed())
                    .createdAt(s.getCreatedAt())
                    .build();
        }
    }
}
