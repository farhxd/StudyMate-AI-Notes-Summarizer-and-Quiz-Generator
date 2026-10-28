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
    public ResponseEntity<Map<String, Object>> createNote(
            Authentication authentication,
            @Valid @RequestBody CreateNoteRequest request) throws IOException {
        String userId = (String) authentication.getPrincipal();
        NoteResponse note = notesService.createNote(userId, request);
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("note", note);
        response.put("id", note.getId());
        response.put("title", note.getTitle());
        response.put("subject", note.getSubject());
        response.put("rawText", note.getRawText());
        if (note.getStatusMessage() != null) {
            response.put("warning", note.getStatusMessage());
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getNotes(
            Authentication authentication,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "subject", required = false) String subject) {
        String userId = (String) authentication.getPrincipal();
        List<NoteResponse> notes = notesService.getUserNotes(userId, search, subject);
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("notes", notes);
        response.put("total", notes.size());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getNoteById(
            Authentication authentication,
            @PathVariable("id") String id) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(notesService.getNoteDetails(id, userId));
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
