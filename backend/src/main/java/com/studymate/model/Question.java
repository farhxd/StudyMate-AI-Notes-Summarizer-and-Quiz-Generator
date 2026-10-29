package com.studymate.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "questions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Question {

    @Id
    @Column(length = 100)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @Column(name = "question_number", nullable = false)
    private Integer questionNumber;

    @Column(name = "question_text", nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "JSONB")
    private String options; // Stored as JSON array string: ["A", "B", "C", "D"]

    @Column(name = "correct_option_index", nullable = false)
    private Integer correctOptionIndex;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "topic_tag", nullable = false, length = 100)
    private String topicTag;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = "q_" + java.util.UUID.randomUUID();
        }
    }
}
