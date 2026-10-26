# StudyMate AI: Faculty Evaluation & Live Demonstration Script
## 5-Minute Practical Walkthrough for College Viva Voce & Laboratory Exam

This script provides an exact, step-by-step sequence for demonstrating the live features of StudyMate AI to faculty examiners.

---

### Step 1: Landing Page & Fast Demonstration Login (30 seconds)
1. Open the application at the root URL.
2. Highlight the clean, minimal educational SaaS interface, responsive layout, and grounding value proposition.
3. Click **"1-Click Student Demo"** or navigate to **Log In** and click the **🎓 Student Account (Alex Chen)** quick-fill card.
4. Point out to the examiner:
   - Stateless JWT issuance and BCrypt password verification.
   - Successful transition to the student **Learning Dashboard**.

---

### Step 2: Dashboard & Pre-Seeded Academic Note (45 seconds)
1. Point to the real-time metric cards:
   - **Notes Saved:** 1+ pre-loaded note.
   - **Quizzes Taken:** 1+ completed attempt.
   - **Average Score % & Active Practice Time.**
2. Show the **"Weak Topic Analysis & Revision Radar"** warning banner.
   - Explain: *"The system calculated that Alex made mistakes on Coffman Deadlock Conditions and highlighted this topic for targeted revision."*
3. Click on the pre-loaded note: **"CPU Scheduling & Deadlock Management"**.

---

### Step 3: Note Details, Summary Modes & Definitions Glossary (1 minute)
1. In the **Note Details** view:
   - Show the **Executive Academic Summary**.
   - Show the **Key Concepts & Core Mechanics** cards.
   - Show the **Important Definitions Glossary** (Convoy Effect, Time Quantum, Banker’s Algorithm).
   - Show the **Formulas & Terms** box (Turnaround Time: `TAT = CT - AT`, Waiting Time: `WT = TAT - BT`).
   - Show the **1-Minute Quick Revision Cramming Card**.
2. Demonstrate the **Detail Level Switcher**:
   - Toggle between **Short** (5-minute revision) and **Detailed** (comprehensive proof/analysis).
   - Click **"Copy Summary"** to demonstrate clipboard integration.
3. Click the **"Extracted Notes"** tab to show the raw normalized source text and prove zero text corruption.

---

### Step 4: Live Quiz Configuration & Anti-Cheat Quiz Session (1.5 minutes)
1. Click **"Generate Quiz"** from the top right button.
2. In the **Configure Practice Quiz** view:
   - Explain the 3 difficulty options: **Easy** (Recall), **Medium** (Trade-offs & Applications), **Hard** (Tricky scenarios).
   - Select **Medium** and choose **5 Questions**.
   - Click **"Generate & Start Quiz"**.
3. During the quiz session:
   - Show the **Live Elapsed Timer** counting seconds.
   - Show the **Progress Bar** (Question 1 of 5).
   - Select answers across the 4 distinct options (A, B, C, D).
   - Point out to the examiner: *"If you open DevTools Network tab, the answers and explanations are NOT present in the response payload. The score cannot be hacked from the client."*
   - Click **"Submit Final Answers"**.

---

### Step 5: Results Evaluation, Explanations & Confetti (45 seconds)
1. Upon submission:
   - Highlight the calculated score percentage badge.
   - If score $\ge 70\%$, point out the celebratory confetti animation.
   - Show the exact time taken and the Correct vs. Incorrect counter.
2. Review individual question cards:
   - Green border for correct answers.
   - Rose border for incorrect answers with clear side-by-side indicator of what the student selected vs. the canonical correct choice.
   - Read aloud one **Academic Justification** explaining why the option is correct.

---

### Step 6: Document Ingestion (PDF / Text) (30 seconds)
1. Navigate to **"Upload Notes"**.
2. Click **"Load Sample DBMS Note"** or drag-and-drop a sample PDF.
3. Show the real-time word counter and subject categorization.
4. Click **"Save & Analyze Note"** to demonstrate instant document indexing.

---

### Step 7: Faculty Admin Panel & Diagnostics (30 seconds)
1. Go to **Profile & Settings**.
2. Click **"Faculty Account: Prof. Sarah Williams (admin@college.edu)"**.
3. Point out:
   - Role badge changes to **Faculty Admin**.
   - The protected **Faculty Admin Panel** activates, rendering the full registered student directory with creation timestamps.
   - Point to the **System Diagnostics** showing Gemini 3.8 Flash engine active and ready.

---

**Summary for Examiner:** *"StudyMate AI proves that generative AI can be rigorously grounded in academic syllabi, paired with server-authoritative testing and learning diagnostics to genuinely elevate student exam preparation."*
