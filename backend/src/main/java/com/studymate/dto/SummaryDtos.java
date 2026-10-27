package com.studymate.dto;

import com.studymate.model.SummaryMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.List;

public class SummaryDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GenerateSummaryRequest {
        @NotBlank(message = "Note ID is required")
        private String noteId;

        @NotNull(message = "Summary mode is required")
        private SummaryMode mode;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class KeyConceptDto {
        private String title;
        private String description;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DefinitionItemDto {
        private String term;
        private String definition;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FormulaOrTermDto {
        private String name;
        private String formulaOrSyntax;
        private String explanation;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SummaryResponse {
        private String id;
        private String noteId;
        private String userId;
        private SummaryMode mode;
        private String executiveSummary;
        private List<KeyConceptDto> keyConcepts;
        private List<DefinitionItemDto> importantDefinitions;
        private List<FormulaOrTermDto> formulasAndTerms;
        private List<String> examTakeaways;
        private String quickRevision;
        private String limitationsNote;
        private String modelUsed;
        private OffsetDateTime createdAt;
    }
}
