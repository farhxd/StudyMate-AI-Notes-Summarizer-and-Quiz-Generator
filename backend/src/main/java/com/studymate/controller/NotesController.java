package com.studymate.controller;

import com.studymate.dto.NoteDtos.*;
import com.studymate.service.NotesService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notes")
public class NotesController {

    private final NotesService notesService;

    public NotesController(NotesService notesService) {
        this.notesService = notesService;
    }

    @PostMapping
    public ResponseEntity<NoteResponse> createNote(
            Authentication authentication,
            @Valid @RequestBody CreateNoteRequest request) throws IOException {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(notesService.createNote(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<NoteResponse>> getNotes(Authentication authentication) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(notesService.getUserNotes(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteResponse> getNoteById(
            Authentication authentication,
            @PathVariable("id") String id) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(notesService.getNoteById(id, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteNote(
            Authentication authentication,
            @PathVariable("id") String id) {
        String userId = (String) authentication.getPrincipal();
        notesService.deleteNote(id, userId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Note deleted successfully."));
    }
}
