# StudyMate AI — Spring Boot 3 & Java 21 Backend Guide

This directory contains the production-ready **Spring Boot 3 (Java 21 LTS)** backend for **StudyMate AI — AI Notes Summarizer & Quiz Generator**, architected specifically for college project evaluations, viva examinations, and production deployment.

---

## 1. Architectural Highlights

- **Framework**: Spring Boot 3.3.4 (Java 21 LTS)
- **Security**: Spring Security with Stateless JWT (JJWT 0.12.6) & BCrypt password hashing (Cost factor 10)
- **Persistence**: Spring Data JPA + Hibernate with PostgreSQL
- **Database Migrations**: Versioned database migrations using **Flyway** (`V1__init_schema.sql`)
- **Document Processing**: **Apache PDFBox 3.0** for deep text extraction, whitespace normalization, and scanned page detection
- **AI Integration**: **Gemini 3.8 Flash** REST integration with structured JSON schema responses for summaries & quizzes
- **Quiz Engine**: Server-authoritative scoring, question isolation during test taking, and answer-level review
- **Health & Monitoring**: Spring Boot Actuator (`/actuator/health`, `/actuator/metrics`)

---

## 2. Directory Structure

```
backend/
├── pom.xml                                   # Maven build file with all dependencies
├── mvnw                                      # Maven wrapper script
├── Dockerfile                                # Multi-stage production container build
├── src/
│   ├── main/
│   │   ├── java/com/studymate/
│   │   │   ├── StudyMateApplication.java     # Spring Boot main class
│   │   │   ├── config/                       # SecurityConfig, JwtProvider, Filters
│   │   │   ├── controller/                   # Auth, Notes, Summary, Quiz, Analytics, Health
│   │   │   ├── dto/                          # Strong typed request & response records
│   │   │   ├── exception/                    # Global REST exception handler
│   │   │   ├── model/                        # JPA Entities (User, Note, Summary, Quiz, etc.)
│   │   │   ├── repository/                   # Spring Data JPA Repositories
│   │   │   └── service/                      # Business logic, PDFBox, Gemini AI client
│   │   └── resources/
│   │       ├── application.properties        # PostgreSQL, Flyway, JWT, Gemini configs
│   │       └── db/migration/
│   │           └── V1__init_schema.sql       # Flyway database migration script
│   └── test/
│       └── java/com/studymate/               # JUnit 5 & Mockito test suite
docker-compose.yml                            # Local PostgreSQL + Spring Boot orchestration
```

---

## 3. Running Locally in VS Code (Step-by-Step)

### Prerequisites:
1. **Java 21 JDK** installed (Oracle JDK 21 or Eclipse Temurin 21). Verify with:
   ```bash
   java -version
   ```
2. **VS Code Extensions**:
   - *Extension Pack for Java* (by Microsoft)
   - *Spring Boot Extension Pack* (by VMware)
3. **PostgreSQL** running locally (or via Docker).

---

### Method A: Running with Local PostgreSQL (Recommended for Development)

#### Step 1: Create PostgreSQL Database
In your `psql` shell or pgAdmin:
```sql
CREATE DATABASE studymatedb;
```

#### Step 2: Open Backend in VS Code
1. In VS Code: `File -> Open Folder` -> select the `backend` folder.
2. Open `src/main/resources/application.properties` and verify your database credentials:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/studymatedb
   spring.datasource.username=postgres
   spring.datasource.password=your_postgres_password
   ```

#### Step 3: Configure Environment Variables
Set your Gemini API key (optional for basic test mode, required for full AI generation):
- In bash / terminal:
  ```bash
  export GEMINI_API_KEY="your-gemini-api-key"
  ```
- Or pass as JVM arg in VS Code `launch.json`:
  ```json
  "env": {
    "GEMINI_API_KEY": "your-gemini-api-key"
  }
  ```

#### Step 4: Run the Spring Boot Application
```bash
# On Linux / macOS:
./mvnw clean compile
./mvnw spring-boot:run

# On Windows PowerShell (e.g. D:\StudyMate\...\backend):
.\mvnw.cmd clean compile
.\mvnw.cmd spring-boot:run
# (Or if you have Maven installed in PATH):
mvn clean compile
mvn spring-boot:run
```

The application will start on: **`http://localhost:8080`**.
Flyway will automatically execute `V1__init_schema.sql` and create all tables!

---

### Method B: Running with 1-Command Docker Compose (Easiest)

If you have Docker installed, you can start both PostgreSQL and the Spring Boot Backend with a single command from the project root:

```bash
docker compose up --build
```
This boots:
- PostgreSQL on port `5432` with database `studymatedb`
- Spring Boot on port `8080`

---

## 4. Connecting the React Frontend to Spring Boot

The React frontend has been pre-configured to connect to the Spring Boot backend seamlessly!

In the root directory of the project, create or edit `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:8080
```

Then run the React frontend:
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser. All authentication, note uploads, summarizations, and quiz submissions will now flow through your Spring Boot 3 backend on port `8080`!

---

## 5. REST API Documentation for College Evaluation & Viva

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Service health, framework version, DB status | No |
| `POST` | `/api/auth/register` | Register new student or faculty account | No |
| `POST` | `/api/auth/login` | Login and receive JWT bearer token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes (`Bearer <token>`) |
| `GET` | `/api/admin/users` | List all registered users (Faculty Admin only) | Yes (`ROLE_ADMIN`) |
| `POST` | `/api/notes` | Upload PDF base64 or raw lecture text | Yes |
| `GET` | `/api/notes` | Get list of user's uploaded notes | Yes |
| `GET` | `/api/notes/{id}` | Get note details and raw extracted text | Yes |
| `DELETE` | `/api/notes/{id}` | Delete note and cascade-delete quizzes | Yes |
| `POST` | `/api/summaries/generate` | Generate AI summary (SHORT, MEDIUM, DETAILED) | Yes |
| `GET` | `/api/summaries/note/{noteId}`| Retrieve previous summaries for a note | Yes |
| `POST` | `/api/quizzes/generate` | Generate grounded MCQs from lecture note | Yes |
| `GET` | `/api/quizzes/{id}/take` | Take quiz (answers hidden from student) | Yes |
| `POST` | `/api/quizzes/submit` | Submit quiz answers for server-side scoring | Yes |
| `GET` | `/api/quizzes/history` | View student's quiz attempt history | Yes |
| `GET` | `/api/quizzes/attempts/{id}` | View detailed attempt result with explanations | Yes |
| `GET` | `/api/analytics/dashboard` | Dashboard analytics (scores, time, trends) | Yes |
