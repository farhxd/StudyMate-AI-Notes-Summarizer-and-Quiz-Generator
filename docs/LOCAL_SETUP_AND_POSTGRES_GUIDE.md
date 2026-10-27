# Complete Guide: Running StudyMate AI in VS Code with Local PostgreSQL

This step-by-step guide walks you through setting up and running **StudyMate AI** locally on your machine using **Visual Studio Code** connected to your own **PostgreSQL** database.

---

## 📋 Prerequisites

Make sure you have the following installed on your computer:
1. **Node.js** (v18, v20, or v22 LTS) — [Download from nodejs.org](https://nodejs.org/)
2. **PostgreSQL** (v14, v15, or v16) — [Download from postgresql.org](https://www.postgresql.org/download/) OR **Docker Desktop**
3. **Visual Studio Code** — [Download from code.visualstudio.com](https://code.visualstudio.com/)
4. A **Gemini API Key** — [Get a free key from Google AI Studio](https://aistudio.google.com/app/apikey)

---

## 🛠️ Step 1: Open the Project in VS Code

1. Download or clone this repository to your computer.
2. Launch **VS Code**.
3. Go to **File > Open Folder...** and select the root directory of this project (`studymate-ai`).
4. Open the integrated terminal in VS Code:
   - Shortcut: ``Ctrl + ` `` (Windows/Linux) or ``Cmd + ` `` (Mac).
   - Or from the menu: **Terminal > New Terminal**.

---

## 📦 Step 2: Install Node Dependencies

In the VS Code terminal, run:

```bash
npm install
```

This installs all dependencies including:
- React 19, Vite, Tailwind CSS v4, Lucide Icons, Recharts
- Express, `@google/genai`, `pg` (PostgreSQL client), `bcryptjs`, `jsonwebtoken`, `pdf-parse`

---

## 🐘 Step 3: Set Up Your PostgreSQL Database

You can set up PostgreSQL using **Option A (Installed PostgreSQL / pgAdmin)** or **Option B (Docker)**.

### Option A: Using Installed PostgreSQL (Standard)

1. Open **pgAdmin** or your terminal/command prompt (`psql`).
2. Connect to your PostgreSQL server as the default `postgres` user:
   ```bash
   psql -U postgres
   ```
3. Create the database:
   ```sql
   CREATE DATABASE studymatedb;
   ```
4. Verify by connecting to it:
   ```sql
   \c studymatedb
   ```
5. *(Optional but recommended)* You can run the schema migration directly from `docs/DATABASE_SCHEMA.sql`, OR simply let StudyMate AI automatically generate all tables on first startup!
   To run it manually:
   ```bash
   psql -U postgres -d studymatedb -f docs/DATABASE_SCHEMA.sql
   ```

### Option B: Using Docker (Fastest — 1 command)

If you have Docker installed, simply run:

```bash
docker run --name studymate-postgres -e POSTGRES_DB=studymatedb -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16-alpine
```

---

## ⚙️ Step 4: Configure Your `.env` File

1. In the root directory of the project in VS Code, create a file named `.env` (or duplicate `.env.example` and rename it to `.env`).
2. Add your database credentials and API key:

```env
# Your Google Gemini API Key from https://aistudio.google.com/app/apikey
GEMINI_API_KEY="AIzaSyYourActualGeminiApiKeyHere"

# PostgreSQL Connection String:
# Format: postgresql://<username>:<password>@<host>:<port>/<database_name>
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/studymatedb"

# Secret key for signing secure JWT login tokens (any random string)
JWT_SECRET="studymate-super-secret-jwt-key-2026"

# Port (default 3000)
PORT=3000
```

> 💡 **Tip:** If your PostgreSQL `postgres` user has a different password, replace the password in `DATABASE_URL` (e.g. `postgresql://postgres:MySecretPassword@localhost:5432/studymatedb`).

---

## 🚀 Step 5: Start the Application

In your VS Code terminal, run:

```bash
npm run dev
```

You will see:
```text
[Database] Connected to PostgreSQL successfully!
[Database] Seeding default student and admin users into PostgreSQL...
StudyMate AI Server listening on port 3000 (Mode: development)
```

---

## 🌐 Step 6: Open the App in Your Browser

1. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```
2. You can immediately log in using the pre-seeded demo accounts:
   - **Student:** `alex@college.edu` / Password: `StudyMate@2026`
   - **Faculty:** `admin@college.edu` / Password: `AdminMaster@2026`
   - Or click **"Create Account"** to register your own account!

---

## 🔍 Step 7: Verify PostgreSQL Data Persistence

You can open `psql` or `pgAdmin` and check that records are actively being created in your database:

```sql
\c studymatedb

-- View registered users
SELECT id, email, full_name, role FROM users;

-- View uploaded notes
SELECT id, title, subject, word_count FROM notes;

-- View quiz attempts
SELECT id, quiz_title, score_percentage FROM quiz_attempts;
```

---

## 🧪 Step 8: Running Automated Tests

Run the backend verification suite anytime to test password hashing, JWT security, and scoring:

```bash
npm test
```

---

## 🏭 Production Build & Run

To build for production and serve the optimized static assets:

```bash
# 1. Build the frontend bundle
npm run build

# 2. Run in production mode
NODE_ENV=production npm start
```

Your app is now production-ready on your local machine with PostgreSQL!
