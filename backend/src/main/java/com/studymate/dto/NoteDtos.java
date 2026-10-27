package com.studymate.dto;

import com.studymate.model.ProcessingStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

public class NoteDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateNoteRequest {
        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Subject name is required")
        private String subject;

        private String fileType; // "pdf" or "text"
        private String fileName;
        private String text; // For direct text input
        private String fileBase64; // For base64 PDF upload
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class NoteResponse {
        private String id;
        private String userId;
        private String title;
        private String subject;
        private String fileName;
        private String fileType;
        private Long fileSizeBytes;
        private String rawText;
        private Integer wordCount;
        private ProcessingStatus processingStatus;
        private String statusMessage;
        private OffsetDateTime createdAt;
        private OffsetDateTime updatedAt;
    }
}
