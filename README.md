# StudyMate AI — AI Notes Summarizer & Quiz Generator
### Second-Year / Third-Year B.Tech CSE Academic Capstone Project

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Java 21](https://img.shields.io/badge/Java_21_LTS-ED8B00?style=flat&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot 3](https://img.shields.io/badge/Spring_Boot_3.3-6DB33F?style=flat&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Flyway](https://img.shields.io/badge/Flyway-CC0202?style=flat&logo=flyway&logoColor=white)](https://flywaydb.org/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-Flash_AI-8E75C2?style=flat)](https://deepmind.google/technologies/gemini/)

> **Live Production Study Companion:** Transforms dense engineering and computer science lecture notes into structured exam summaries, grounded 4-option practice tests with anti-cheat server scoring, and active learning diagnostics.

👉 **Looking to run this locally in VS Code with your own PostgreSQL?** Read the [Step-by-Step Spring Boot & PostgreSQL Setup Guide](README_SPRING_BOOT.md) and [docs/LOCAL_SETUP_AND_POSTGRES_GUIDE.md](docs/LOCAL_SETUP_AND_POSTGRES_GUIDE.md).

---

## 🎯 Key Project Features

1. **Smart Document Ingestion:**
   - Ingest text-based course PDFs (up to 10 MB) or paste lecture text directly.
   - Built-in scanned PDF raster detection via Apache PDFBox to alert students when OCR is required instead of hallucinating content.
2. **Grounded AI Academic Summarization:**
   - Three selectable detail levels: **Short** (5-minute quick revision), **Medium** (Standard Exam prep), and **Detailed** (Comprehensive analysis).
   - Structured sections: Executive Summary, Key Concepts, Definitions Glossary, Mathematical Formulas/Syntax, High-Probability Exam Takeaways, and 1-Minute Cramming Card.
   - Grounded in source notes with explicit limitation warnings if information is absent.
3. **Server-Authoritative Anti-Cheat Quiz Engine:**
   - Generates 4-option MCQs across **Easy**, **Medium**, and **Hard** difficulty levels.
   - **Anti-Cheat Guarantee:** Correct answer keys and explanations are completely withheld from the browser until submission.
   - Generates detailed step-by-step academic justifications for every question.
4. **Learning Analytics & Weak Topic Radar:**
   - Visualizes score trends across previous tests using Recharts.
   - Automatically tracks error frequency by sub-topic and highlights weak areas needing revision before semester examinations.
5. **Security & Role-Based Access Control (RBAC):**
   - Stateless JWT tokens signed with HMAC-SHA256 (JJWT 0.12).
   - Passwords hashed with BCrypt (Cost factor 10).
   - Multi-role support (`USER` for students, `ADMIN` for faculty review).

---

## 📂 Repository Directory Structure

```
├── README.md                          # Master project documentation
├── README_SPRING_BOOT.md              # Detailed Spring Boot 3 + Java 21 guide
├── package.json                       # Frontend dependencies & build scripts
├── vite.config.ts                     # Vite build config with port 3000 & Spring Boot API proxy
├── Dockerfile                         # Production frontend container
├── docker-compose.yml                 # 1-Command PostgreSQL + Spring Boot + React setup
├── metadata.json                      # AI Studio capabilities configuration
│
├── src/                               # Frontend (React 19 + Vite + Tailwind CSS)
│   ├── main.tsx                       # React DOM entrypoint
│   ├── App.tsx                        # Router & layout controller
│   ├── api/client.ts                  # Typed Fetch API client with JWT Bearer
│   ├── context/                       # Global state (AuthContext, ToastContext)
│   ├── components/                    # Reusable components (Navbar, Footer)
│   ├── pages/                         # 13 Complete Application Views
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── UploadNotesPage.tsx
│   │   ├── NotesLibraryPage.tsx
│   │   ├── NoteDetailPage.tsx
│   │   ├── QuizConfigPage.tsx
│   │   ├── QuizTakePage.tsx
│   │   ├── QuizResultPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── NotFoundPage.tsx
│   └── types/client.ts                # Client TypeScript interfaces
│
├── backend/                           # Production Spring Boot 3 + Java 21 Backend
│   ├── pom.xml                        # Maven configuration (Security, JPA, Flyway, PDFBox)
│   ├── mvnw                           # Maven wrapper script
│   ├── Dockerfile                     # Spring Boot Docker container build
│   └── src/
│       ├── main/java/com/studymate/
│       │   ├── StudyMateApplication.java
│       │   ├── config/                # SecurityConfig, JwtAuthenticationFilter, JwtProvider
│       │   ├── controller/            # Auth, Notes, Summary, Quiz, Analytics, Health
│       │   ├── dto/                   # Strongly typed request/response DTOs
│       │   ├── exception/             # GlobalExceptionHandler
│       │   ├── model/                 # JPA Entities (User, Note, Summary, Quiz, Question, Attempt)
│       │   ├── repository/            # Spring Data JPA Repositories
│       │   └── service/               # AuthService, NoteService, SummaryService, QuizService, GeminiAiService
│       ├── main/resources/
│       │   ├── application.yml        # PostgreSQL, JPA, Flyway, JWT, Gemini configs
│       │   └── db/migration/
│       │       └── V1__init_schema.sql# Flyway database migration script
│       └── test/java/com/studymate/   # JUnit 5 & Mockito test suite
│
└── docs/                              # College Submission Deliverables
    ├── COLLEGE_SUBMISSION_REPORT.md   # Comprehensive project report
    ├── VIVA_QUESTIONS_AND_ANSWERS.md  # 13 high-yield viva questions with answers
    ├── DEMO_EVALUATION_SCRIPT.md      # 5-minute practical faculty evaluation guide
    └── DATABASE_SCHEMA.sql            # Normalized 3NF PostgreSQL DDL
```

---

## 🚀 Quick Start Guide

### 1. Running the Full Stack with Docker Compose (Recommended)
```bash
docker compose up --build
```
This single command spins up:
- **PostgreSQL 16** on `localhost:5432`
- **Spring Boot 3 (Java 21)** on `localhost:8080`
- **React Frontend** on `localhost:3000`

### 2. Running Locally with VS Code

#### Backend (Spring Boot 3 + Java 21):
```bash
cd backend
./mvnw spring-boot:run
```
*(Runs on port 8080. Automatically applies Flyway schema migrations)*

#### Frontend (React 19 + Vite):
```bash
npm install
npm run dev
```
*(Runs on port 3000. Proxies all `/api/*` requests to `http://localhost:8080`)*

---

## 🎓 Viva Voce & Evaluation References
- **Spring Boot Backend Guide:** [`README_SPRING_BOOT.md`](README_SPRING_BOOT.md)
- **Architecture & Report:** [`docs/COLLEGE_SUBMISSION_REPORT.md`](docs/COLLEGE_SUBMISSION_REPORT.md)
- **Viva Questions & Answers:** [`docs/VIVA_QUESTIONS_AND_ANSWERS.md`](docs/VIVA_QUESTIONS_AND_ANSWERS.md)
- **Demonstration Walkthrough:** [`docs/DEMO_EVALUATION_SCRIPT.md`](docs/DEMO_EVALUATION_SCRIPT.md)
- **Database Schema DDL:** [`docs/DATABASE_SCHEMA.sql`](docs/DATABASE_SCHEMA.sql)
