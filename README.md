# StudyMate AI — AI Notes Summarizer & Quiz Generator
### Second-Year / Third-Year B.Tech CSE Academic Capstone Project

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express.js-404D59?style=flat)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Gemini 3.8 Flash](https://img.shields.io/badge/Google_Gemini-3.8_Flash-8E75C2?style=flat)](https://deepmind.google/technologies/gemini/)

> **Live Production Study Companion:** Transforms dense engineering and computer science lecture notes into structured exam summaries, grounded 4-option practice tests with anti-cheat server scoring, and active learning diagnostics.

👉 **Looking to run this locally in VS Code with your own PostgreSQL?** Read the [Step-by-Step Local & PostgreSQL Setup Guide](docs/LOCAL_SETUP_AND_POSTGRES_GUIDE.md).

---

## 🎯 Key Project Features

1. **Smart Document Ingestion:**
   - Ingest text-based course PDFs (up to 10 MB) or paste lecture text directly.
   - Built-in scanned PDF raster detection to alert students when OCR is required instead of hallucinating content.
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
   - Stateless JWT tokens signed with HMAC-SHA256.
   - Passwords hashed with BCrypt (10 rounds).
   - Multi-role support (`USER` for students, `ADMIN` for faculty review).

---

## 📂 Repository Directory Structure

```
├── README.md                          # Master project documentation
├── server.ts                          # Express server with Vite dev middleware
├── package.json                       # Dependencies & build scripts
├── Dockerfile                         # Production multi-stage Dockerfile
├── docker-compose.yml                 # Local PostgreSQL & App compose file
├── metadata.json                      # AI Studio capabilities configuration
│
├── src/                               # Frontend (React 19 + Vite + Tailwind CSS)
│   ├── main.tsx                       # React DOM entrypoint
│   ├── App.tsx                        # Router & layout controller
│   ├── api/client.ts                  # Typed Axios/Fetch API client with JWT Bearer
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
├── server/                            # Backend Engine (REST Architecture)
│   ├── controllers/                   # Auth, Notes, Summary, Quiz, Analytics
│   ├── middleware/auth.ts             # JWT authentication & RBAC guards
│   ├── services/                      # Gemini 3.8 Flash AI & PDFBox text extractor
│   ├── db/store.ts                    # Persistent database store & seed data
│   ├── types/index.ts                 # Shared entity & DTO schemas
│   └── tests/suite.test.ts            # Automated regression test suite
│
├── backend-spring-boot/               # Academic Java 21 / Spring Boot 3.3 Reference
│   ├── pom.xml                        # Maven dependencies (Security, JPA, Flyway)
│   └── src/main/resources/db/         # Flyway V1 database migrations
│
└── docs/                              # College Submission Deliverables
    ├── COLLEGE_SUBMISSION_REPORT.md   # Comprehensive project report
    ├── VIVA_QUESTIONS_AND_ANSWERS.md  # 13 high-yield viva questions with answers
    ├── DEMO_EVALUATION_SCRIPT.md      # 5-minute practical faculty evaluation guide
    └── DATABASE_SCHEMA.sql            # Normalized 3NF PostgreSQL DDL
```

---

## 🚀 Quick Start Guide

### 1. Pre-Configured Demo Accounts for Faculty Review
For rapid evaluation without manual signup, use the 1-click login buttons in the UI:
- **Student Account:** `alex@college.edu` / `StudyMate@2026` (Role: `USER`)
- **Faculty Account:** `admin@college.edu` / `AdminMaster@2026` (Role: `ADMIN`)

### 2. Running Locally
```bash
# Install dependencies
npm install

# Run automated test suite
npm test

# Start the full-stack development server (Port 3000)
npm run dev
```

### 3. Running with Docker Compose
```bash
docker compose up --build
```
The application will be live at `http://localhost:3000`.

---

## 🧪 Automated Testing

Run the included verification suite to validate BCrypt hashing, JWT issuance, tenant resource isolation, and quiz scoring:
```bash
npm test
```

Expected Output:
```text
--- Starting StudyMate AI Test Suite ---
  ✓ PASS: BCrypt password hashing and salt verification
  ✓ PASS: JWT token generation and payload decoding
  ✓ PASS: Document text cleaner normalizes spaces and returns cleaned content
  ✓ PASS: Student data isolation prevents cross-tenant access
  ✓ PASS: Quiz score calculation gives exact percentage and evaluates correct answers

--- Test Suite Summary: 5 passed, 0 failed ---
```

---

## 🎓 Viva Voce & Evaluation References
- **Architecture & Report:** [`docs/COLLEGE_SUBMISSION_REPORT.md`](docs/COLLEGE_SUBMISSION_REPORT.md)
- **Viva Questions & Answers:** [`docs/VIVA_QUESTIONS_AND_ANSWERS.md`](docs/VIVA_QUESTIONS_AND_ANSWERS.md)
- **Demonstration Walkthrough:** [`docs/DEMO_EVALUATION_SCRIPT.md`](docs/DEMO_EVALUATION_SCRIPT.md)
- **Database Schema DDL:** [`docs/DATABASE_SCHEMA.sql`](docs/DATABASE_SCHEMA.sql)
