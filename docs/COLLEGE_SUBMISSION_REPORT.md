# StudyMate AI — AI Notes Summarizer & Quiz Generator
## Academic Project Report & Capstone Documentation
**Department:** Computer Science & Engineering (B.Tech CSE)  
**Curriculum Level:** Second-Year / Third-Year Capstone Project  
**Author / Candidate:** Student Submission  
**Academic Year:** 2026  

---

## 1. Project Title and Abstract

**Title:** StudyMate AI: Grounded Educational Content Synthesizer, Dynamic Quiz Generator, and Academic Progress Tracker

**Abstract:**  
Engineering and computer science curricula impose substantial cognitive demands on students, requiring the comprehension of multi-hundred-page lecture notes, textbook slides, and algorithm proofs prior to semester examinations. Traditional large language model study tools suffer from two prominent weaknesses: **hallucinations** (fabricating facts not present in syllabus materials) and **lack of academic structuring** (producing unstructured prose instead of exam-oriented definitions, formulas, and revision cards).

*StudyMate AI* is a production-grade full-stack study assistant engineered to address these challenges. Students upload PDF or text lecture notes, which are parsed, normalized, and processed via server-side AI integration using Gemini 3.8 Flash with strictly constrained JSON schema validation. The system synthesizes material into:
1. Multi-tier academic summaries (Short, Medium, Detailed) featuring key concept breakdowns, definition glossaries, mathematical formulas, and exam takeaways.
2. Grounded, 4-option multiple-choice quizzes (Easy, Medium, Hard) scored with server-side authority to prevent client-side answer tampering.
3. Interactive performance analytics tracking score trajectory over time and automatically identifying weak topics where students commit repeated mistakes.

---

## 2. Problem Statement

College students preparing for internal tests, university finals, and technical campus interviews experience:
1. **Information Overload:** Dense academic notes require hours of manual summarization.
2. **Passive vs. Active Recall:** Merely re-reading notes yields low retention compared to active retrieval practice (quizzing).
3. **AI Untrustworthiness:** Generic conversational chatbots invent unsupported concepts or answer keys, eroding trust before high-stakes exams.
4. **Lack of Gap Diagnostics:** Students lack automated diagnostic visibility into which specific sub-topics require revision.

---

## 3. Motivation and Objectives

### Motivation
To engineer an accessible, reliable, college-focused web platform that transforms passive reading into active mastery while guaranteeing strict adherence to the student's actual uploaded material.

### Core Objectives
1. **Document Ingestion:** Enable drag-and-drop ingestion of course PDFs and text notes with scanned-PDF detection.
2. **Grounded Summarization:** Provide structured, halluncination-resistant study guides with explicit limitation warnings if source notes are incomplete.
3. **Authoritative Quiz Generation:** Generate 4-option MCQs where answer evaluation and score computation happen exclusively on the server.
4. **Learning Analytics:** Calculate real statistical metrics, visualizing score progression and surfacing weak topics.
5. **Robust Security & Tenant Isolation:** Enforce stateless JWT authentication, BCrypt password hashing, and role-based access control.

---

## 4. System Architecture & DFD

### High-Level Architecture Diagram

```mermaid
graph TD
    Client[React 19 Frontend SPA\nVite + Tailwind CSS] -->|HTTPS REST API / JSON| Gateway[Express Backend / Spring Boot 3.3]
    Gateway --> Auth[JWT & BCrypt Security Filter]
    Auth --> NotesService[Notes & PDF Ingestion Engine]
    Auth --> SummaryService[AI Summarizer Service]
    Auth --> QuizService[Quiz Generator & Scoring Service]
    Auth --> AnalyticsService[Analytics & Weak-Topic Aggregator]

    SummaryService -->|Strict JSON Schema| GeminiAPI[Google Gemini 3.8 Flash]
    QuizService -->|Grounded 4-Option Prompt| GeminiAPI

    NotesService --> DB[(PostgreSQL Database\nNormalized 3NF Schema)]
    SummaryService --> DB
    QuizService --> DB
    AnalyticsService --> DB
```

### Data Flow Diagram (DFD Level 1)

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as React Client
    participant API as Backend Server
    participant Gemini as Gemini 3.8 Flash
    participant DB as Relational Store

    Student->>UI: Uploads Lecture Notes (PDF/Text)
    UI->>API: POST /api/notes (Multipart/JSON)
    API->>API: Extract & Validate Text Length
    API->>DB: INSERT into notes (status: READY)
    API-->>UI: Note Created Response

    Student->>UI: Requests Exam Summary (Mode: Medium)
    UI->>API: POST /api/summaries/generate { noteId, mode }
    API->>Gemini: generateContent(systemInstruction, responseSchema, noteText)
    Gemini-->>API: Validated JSON Summary
    API->>DB: INSERT into summaries
    API-->>UI: Summary Displayed (Concepts, Definitions, Formulas)

    Student->>UI: Requests Quiz Generation (Difficulty: Medium)
    UI->>API: POST /api/quizzes/generate { noteId, count: 5 }
    API->>Gemini: Generate 5 MCQs with explanations
    Gemini-->>API: JSON Questions Array
    API->>DB: INSERT into quizzes & questions (correctOptionIndex stored server-side)
    API-->>UI: Quiz Created (Answers redacted)

    Student->>UI: Answers Questions & Submits
    UI->>API: POST /api/quizzes/submit { answers: [{ questionId, selectedIndex }] }
    API->>API: Evaluate each answer vs canonical DB record
    API->>DB: INSERT into quiz_attempts & quiz_attempt_answers
    API-->>UI: Final Score %, Explanations, Confetti Trigger
```

---

## 5. Database Schema & Entity Relationships

The relational model is normalized to Third Normal Form (3NF) to eliminate update anomalies and guarantee data isolation between students.

```mermaid
erDiagram
    USERS ||--o{ NOTES : creates
    USERS ||--o{ QUIZ_ATTEMPTS : completes
    NOTES ||--o{ SUMMARIES : generates
    NOTES ||--o{ QUIZZES : generates
    QUIZZES ||--|{ QUESTIONS : contains
    QUIZZES ||--o{ QUIZ_ATTEMPTS : evaluates
    QUIZ_ATTEMPTS ||--|{ QUIZ_ATTEMPT_ANSWERS : contains
    QUESTIONS ||--o{ QUIZ_ATTEMPT_ANSWERS : verifies

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string role
        timestamp created_at
    }

    NOTES {
        uuid id PK
        uuid user_id FK
        string title
        string subject
        text raw_text
        integer word_count
        string processing_status
    }

    SUMMARIES {
        uuid id PK
        uuid note_id FK
        uuid user_id FK
        string mode
        text executive_summary
        jsonb key_concepts
        jsonb important_definitions
        jsonb formulas_and_terms
        jsonb exam_takeaways
        text quick_revision
    }

    QUIZZES {
        uuid id PK
        uuid note_id FK
        uuid user_id FK
        string title
        string difficulty
        integer question_count
    }

    QUESTIONS {
        uuid id PK
        uuid quiz_id FK
        integer question_number
        text question_text
        jsonb options
        integer correct_option_index
        text explanation
        string topic_tag
    }

    QUIZ_ATTEMPTS {
        uuid id PK
        uuid quiz_id FK
        uuid user_id FK
        integer total_questions
        integer correct_answers
        numeric score_percentage
        integer time_spent_seconds
        timestamp completed_at
    }

    QUIZ_ATTEMPT_ANSWERS {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        integer selected_option_index
        boolean is_correct
    }
```

---

## 6. Functional Verification & Test Results

An automated test suite (`npx tsx server/tests/suite.test.ts`) executes regression verification across security, data isolation, and scoring:

| Test ID | Module Tested | Verification Criteria | Result |
| :--- | :--- | :--- | :--- |
| **TC-01** | Security / Auth | BCrypt 10-round salt generation and password verification | **PASS** |
| **TC-02** | Security / Auth | JWT issuance and claims signature integrity check | **PASS** |
| **TC-03** | Document Ingestion | Document text cleaner normalizes irregular whitespace | **PASS** |
| **TC-04** | Tenant Isolation | Verifies users cannot read or delete other students' notes | **PASS** |
| **TC-05** | Quiz Integrity | Server scores answers accurately without browser trusting | **PASS** |

---

## 7. Educational Impact & Conclusion

StudyMate AI bridges the gap between raw educational content and active revision. By applying rigorous prompt engineering, JSON schema validation, and server-authoritative scoring, the platform empowers college students to study efficiently, test themselves with confidence, and pinpoint learning gaps before final examinations.
