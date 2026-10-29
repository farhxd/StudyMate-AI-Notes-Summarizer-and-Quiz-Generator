package com.studymate.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;

@Entity
@Table(name = "summaries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Summary {

    @Id
    @Column(length = 100)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "note_id", nullable = false)
    private Note note;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SummaryMode mode;

    @Column(name = "executive_summary", nullable = false, columnDefinition = "TEXT")
    private String executiveSummary;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "key_concepts", nullable = false, columnDefinition = "JSONB")
    private String keyConcepts;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "important_definitions", nullable = false, columnDefinition = "JSONB")
    private String importantDefinitions;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "formulas_and_terms", nullable = false, columnDefinition = "JSONB")
    private String formulasAndTerms;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "exam_takeaways", nullable = false, columnDefinition = "JSONB")
    private String examTakeaways;

    @Column(name = "quick_revision", nullable = false, columnDefinition = "TEXT")
    private String quickRevision;

    @Column(name = "limitations_note", columnDefinition = "TEXT")
    private String limitationsNote;

    @Column(name = "model_used", nullable = false, length = 50)
    @Builder.Default
    private String modelUsed = "gemini-3.8-flash";

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = "sum_" + java.util.UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
    }
}
