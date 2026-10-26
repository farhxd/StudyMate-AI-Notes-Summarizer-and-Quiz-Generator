import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import {
  User,
  Note,
  Summary,
  Quiz,
  Question,
  QuizAttempt,
  QuizAttemptAnswer,
} from '../types/index.ts';

interface DatabaseSchema {
  users: User[];
  notes: Note[];
  summaries: Summary[];
  quizzes: Quiz[];
  questions: Question[];
  quizAttempts: QuizAttempt[];
  quizAttemptAnswers: QuizAttemptAnswer[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'studymate_db.json');

class DatabaseStore {
  private data: DatabaseSchema = {
    users: [],
    notes: [],
    summaries: [],
    quizzes: [],
    questions: [],
    quizAttempts: [],
    quizAttemptAnswers: [],
  };

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure all arrays exist
        this.data.users = this.data.users || [];
        this.data.notes = this.data.notes || [];
        this.data.summaries = this.data.summaries || [];
        this.data.quizzes = this.data.quizzes || [];
        this.data.questions = this.data.questions || [];
        this.data.quizAttempts = this.data.quizAttempts || [];
        this.data.quizAttemptAnswers = this.data.quizAttemptAnswers || [];
      } else {
        this.seedInitialData();
        this.save();
      }
    } catch (err) {
      console.error('Failed to initialize database store, resetting to initial seed:', err);
      this.seedInitialData();
      this.save();
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database to file:', err);
    }
  }

  private seedInitialData() {
    const studentId = 'usr_alex_chen_demo';
    const adminId = 'usr_admin_williams_demo';

    const salt = bcrypt.genSaltSync(10);
    const studentPasswordHash = bcrypt.hashSync('StudyMate@2026', salt);
    const adminPasswordHash = bcrypt.hashSync('AdminMaster@2026', salt);

    const now = new Date().toISOString();
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const oneDayAgo = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString();

    const users: User[] = [
      {
        id: studentId,
        email: 'alex@college.edu',
        passwordHash: studentPasswordHash,
        fullName: 'Alex Chen',
        role: 'USER',
        createdAt: twoDaysAgo,
      },
      {
        id: adminId,
        email: 'admin@college.edu',
        passwordHash: adminPasswordHash,
        fullName: 'Prof. Sarah Williams',
        role: 'ADMIN',
        createdAt: twoDaysAgo,
      },
    ];

    const note1Id = 'note_os_scheduling_01';
    const note1Text = `Chapter 5: CPU Scheduling and Deadlock Management in Modern Operating Systems.
CPU scheduling is the basis of multiprogrammed operating systems. By switching the CPU among processes, the operating system can make the computer more productive.
A process execution consists of a cycle of CPU execution and I/O wait. Processes alternate between these two states.
The CPU scheduler selects from among the processes in ready queue, and allocates a CPU core to one of them.
Common scheduling criteria include:
1. CPU utilization: Keep the CPU as busy as possible (conceptually 40% to 90%).
2. Throughput: Number of processes that complete their execution per time unit.
3. Turnaround time: The interval from the time of submission of a process to the time of completion. Formula: Turnaround Time = Completion Time - Arrival Time.
4. Waiting time: The sum of the periods spent waiting in the ready queue. Formula: Waiting Time = Turnaround Time - Burst Time.
5. Response time: Time from the submission of a request until the first response is produced.

Scheduling Algorithms:
- First-Come, First-Served (FCFS): Simple but suffers from the Convoy effect where short processes wait behind long CPU-bound processes. Non-preemptive.
- Shortest-Job-First (SJF): Provably optimal in giving the minimum average waiting time. Preemptive SJF is known as Shortest-Remaining-Time-First (SRTF).
- Round Robin (RR): Designed specifically for time-sharing systems. Each process gets a small unit of CPU time (time quantum q), usually 10 to 100 milliseconds. After this time has elapsed, the process is preempted and added to the tail of the ready queue. If q is too large, RR behaves like FCFS; if q is too small, context-switch overhead dominates.
- Priority Scheduling: CPU is allocated to the process with the highest priority. A major problem is Indefinite Blocking or Starvation. The solution is Aging (gradually increasing the priority of processes that wait in the system for a long time).

Deadlock Principles:
A deadlock is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource acquired by some other process.
Coffman's Four Necessary Conditions for Deadlock:
1. Mutual Exclusion: At least one resource must be held in a non-shareable mode.
2. Hold and Wait: A process must be holding at least one resource and waiting to acquire additional resources held by other processes.
3. No Preemption: Resources cannot be preempted; a resource can be released only voluntarily by the process holding it after that process has completed its task.
4. Circular Wait: A closed chain of processes exists such that each process holds at least one resource needed by the next process in the chain.

Deadlock Handling Methods:
- Deadlock Prevention: Provide a set of methods to ensure that at least one of the four necessary conditions cannot hold.
- Deadlock Avoidance: Requires the system to have prior information about which resources a process will claim and use. The Banker's Algorithm (developed by Edsger Dijkstra) tests for safety by simulating the allocation of predetermined maximum possible amounts of all resources.
- Deadlock Detection and Recovery: Allow deadlocks to occur, detect them via Resource-Allocation Graph (RAG) cycle detection, and recover by process termination or resource preemption.
- Ostrich Algorithm: Stick your head in the sand and pretend the problem never happens (common in general-purpose OS like Linux and Windows due to rare occurrence vs overhead trade-off).`;

    const notes: Note[] = [
      {
        id: note1Id,
        userId: studentId,
        title: 'CPU Scheduling & Deadlock Management',
        subject: 'Operating Systems',
        fileName: 'os_unit2_scheduling_deadlocks.pdf',
        fileType: 'pdf',
        fileSizeBytes: 48200,
        rawText: note1Text,
        wordCount: 520,
        processingStatus: 'READY',
        statusMessage: 'Text successfully extracted and analyzed',
        createdAt: twoDaysAgo,
        updatedAt: twoDaysAgo,
      },
    ];

    const summary1Id = 'sum_os_scheduling_01';
    const summaries: Summary[] = [
      {
        id: summary1Id,
        noteId: note1Id,
        userId: studentId,
        mode: 'MEDIUM',
        executiveSummary:
          'This unit covers core multiprogramming principles focusing on CPU scheduling metrics, classical scheduling algorithms (FCFS, SJF, RR, Priority), Coffman conditions for deadlocks, and safe state avoidance using the Banker’s Algorithm.',
        keyConcepts: [
          {
            title: 'CPU Scheduler & Dispatcher',
            description:
              'Selects ready processes to allocate CPU cores. Performance depends on balancing CPU utilization, throughput, turnaround, and waiting time.',
          },
          {
            title: 'Starvation & Aging Solution',
            description:
              'Low-priority processes may wait indefinitely in priority scheduling. Aging solves this by incrementing process priority over time.',
          },
          {
            title: 'Coffman 4 Conditions',
            description:
              'Mutual exclusion, hold & wait, no preemption, and circular wait must all hold simultaneously for deadlock to occur.',
          },
        ],
        importantDefinitions: [
          {
            term: 'Convoy Effect',
            definition:
              'Phenomenon in FCFS scheduling where many short I/O-bound processes wait for one long CPU-bound process to release the CPU.',
          },
          {
            term: 'Time Quantum',
            definition:
              'Fixed slice of CPU time (typically 10-100ms) assigned to a process in Round Robin scheduling before preemption.',
          },
          {
            term: 'Banker’s Algorithm',
            definition:
              'Deadlock avoidance algorithm created by Dijkstra that ensures the system never enters an unsafe state before allocating resources.',
          },
        ],
        formulasAndTerms: [
          {
            name: 'Turnaround Time (TAT)',
            formulaOrSyntax: 'TAT = Completion Time - Arrival Time',
            explanation: 'Total elapsed time from job arrival until finish.',
          },
          {
            name: 'Waiting Time (WT)',
            formulaOrSyntax: 'WT = Turnaround Time - Burst Time',
            explanation: 'Total time spent waiting idly in the ready queue.',
          },
        ],
        examTakeaways: [
          'SJF is provably optimal for minimizing average waiting time, but future CPU burst lengths cannot be known in advance.',
          'To prevent deadlocks, systematically break at least one of Coffman’s 4 conditions (e.g. impose total ordering on resource allocation to prevent circular wait).',
          'A safe state is not a deadlock, and all deadlocked states are unsafe, but not all unsafe states lead to deadlocks.',
        ],
        quickRevision:
          'Remember: Turnaround = Finish - Arrival; Wait = Turnaround - Burst. Coffman: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. Avoidance: Banker’s algorithm simulates safety state before granting requests.',
        modelUsed: 'gemini-3.8-flash',
        createdAt: twoDaysAgo,
      },
    ];

    const quiz1Id = 'quiz_os_scheduling_01';
    const quizzes: Quiz[] = [
      {
        id: quiz1Id,
        noteId: note1Id,
        userId: studentId,
        title: 'CPU Scheduling & Deadlock Mastery Quiz',
        difficulty: 'MEDIUM',
        questionCount: 5,
        createdAt: twoDaysAgo,
      },
    ];

    const questions: Question[] = [
      {
        id: 'q_01',
        quizId: quiz1Id,
        questionNumber: 1,
        questionText: 'Which CPU scheduling algorithm is provably optimal for minimizing average waiting time?',
        options: [
          'First-Come, First-Served (FCFS)',
          'Shortest-Job-First (SJF)',
          'Round Robin (RR)',
          'Multilevel Queue Scheduling',
        ],
        correctOptionIndex: 1,
        explanation:
          'Shortest-Job-First (SJF) is mathematically optimal because placing shorter CPU bursts ahead of longer ones minimizes the queue delay for subsequent processes.',
        topicTag: 'Scheduling Algorithms',
      },
      {
        id: 'q_02',
        quizId: quiz1Id,
        questionNumber: 2,
        questionText:
          'What happens in Round Robin scheduling if the time quantum (q) is chosen to be extremely large?',
        options: [
          'The scheduler degrades into First-Come, First-Served (FCFS)',
          'Context switching overhead paralyzes the CPU',
          'Average turnaround time reaches zero',
          'The system deadlocks immediately',
        ],
        correctOptionIndex: 0,
        explanation:
          'When the time quantum exceeds the longest process burst time, processes complete without preemption, exactly reproducing FCFS behavior.',
        topicTag: 'Round Robin',
      },
      {
        id: 'q_03',
        quizId: quiz1Id,
        questionNumber: 3,
        questionText:
          'Which technique is standardly used to prevent starvation of low-priority processes in priority scheduling?',
        options: ['Thrashing', 'Aging', 'Paging', 'Spooling'],
        correctOptionIndex: 1,
        explanation:
          'Aging gradually increases the numerical priority of a process as it waits longer in the ready queue, guaranteeing eventual execution.',
        topicTag: 'Priority Scheduling',
      },
      {
        id: 'q_04',
        quizId: quiz1Id,
        questionNumber: 4,
        questionText: 'Which of the following is NOT one of Coffman’s four necessary conditions for deadlock?',
        options: ['Mutual Exclusion', 'Hold and Wait', 'Preemptive Resource Seizure', 'Circular Wait'],
        correctOptionIndex: 2,
        explanation:
          'The necessary condition is "No Preemption" (resources cannot be forcibly taken). Preemptive resource seizure actually eliminates deadlocks.',
        topicTag: 'Deadlock Conditions',
      },
      {
        id: 'q_05',
        quizId: quiz1Id,
        questionNumber: 5,
        questionText:
          'What is the formula used to calculate the Waiting Time of a process in standard scheduling evaluation?',
        options: [
          'Waiting Time = Arrival Time - Burst Time',
          'Waiting Time = Turnaround Time - Burst Time',
          'Waiting Time = Completion Time + Arrival Time',
          'Waiting Time = Burst Time / Time Quantum',
        ],
        correctOptionIndex: 1,
        explanation:
          'Waiting Time is the time spent waiting in the ready queue: Total Turnaround Time minus the time actually running (Burst Time).',
        topicTag: 'Scheduling Metrics',
      },
    ];

    const attempt1Id = 'att_os_demo_01';
    const quizAttempts: QuizAttempt[] = [
      {
        id: attempt1Id,
        quizId: quiz1Id,
        userId: studentId,
        quizTitle: 'CPU Scheduling & Deadlock Mastery Quiz',
        subject: 'Operating Systems',
        difficulty: 'MEDIUM',
        totalQuestions: 5,
        correctAnswers: 4,
        scorePercentage: 80,
        timeSpentSeconds: 142,
        completedAt: oneDayAgo,
      },
    ];

    const quizAttemptAnswers: QuizAttemptAnswer[] = [
      {
        id: 'ans_01',
        attemptId: attempt1Id,
        questionId: 'q_01',
        selectedOptionIndex: 1,
        isCorrect: true,
        questionText: questions[0].questionText,
        options: questions[0].options,
        correctOptionIndex: questions[0].correctOptionIndex,
        explanation: questions[0].explanation,
        topicTag: questions[0].topicTag,
      },
      {
        id: 'ans_02',
        attemptId: attempt1Id,
        questionId: 'q_02',
        selectedOptionIndex: 0,
        isCorrect: true,
        questionText: questions[1].questionText,
        options: questions[1].options,
        correctOptionIndex: questions[1].correctOptionIndex,
        explanation: questions[1].explanation,
        topicTag: questions[1].topicTag,
      },
      {
        id: 'ans_03',
        attemptId: attempt1Id,
        questionId: 'q_03',
        selectedOptionIndex: 1,
        isCorrect: true,
        questionText: questions[2].questionText,
        options: questions[2].options,
        correctOptionIndex: questions[2].correctOptionIndex,
        explanation: questions[2].explanation,
        topicTag: questions[2].topicTag,
      },
      {
        id: 'ans_04',
        attemptId: attempt1Id,
        questionId: 'q_04',
        selectedOptionIndex: 1, // selected wrong option (1 instead of 2)
        isCorrect: false,
        questionText: questions[3].questionText,
        options: questions[3].options,
        correctOptionIndex: questions[3].correctOptionIndex,
        explanation: questions[3].explanation,
        topicTag: questions[3].topicTag,
      },
      {
        id: 'ans_05',
        attemptId: attempt1Id,
        questionId: 'q_05',
        selectedOptionIndex: 1,
        isCorrect: true,
        questionText: questions[4].questionText,
        options: questions[4].options,
        correctOptionIndex: questions[4].correctOptionIndex,
        explanation: questions[4].explanation,
        topicTag: questions[4].topicTag,
      },
    ];

    this.data = {
      users,
      notes,
      summaries,
      quizzes,
      questions,
      quizAttempts,
      quizAttemptAnswers,
    };
  }

  // --- User Repository Methods ---
  findUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `usr_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  getAllUsers(): Omit<User, 'passwordHash'>[] {
    return this.data.users.map(({ passwordHash: _, ...rest }) => rest);
  }

  // --- Notes Repository Methods ---
  findNotesByUserId(userId: string): Note[] {
    return this.data.notes
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findNoteById(noteId: string): Note | undefined {
    return this.data.notes.find((n) => n.id === noteId);
  }

  createNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note {
    const now = new Date().toISOString();
    const newNote: Note = {
      ...note,
      id: `note_${crypto.randomUUID()}`,
      createdAt: now,
      updatedAt: now,
    };
    this.data.notes.push(newNote);
    this.save();
    return newNote;
  }

  updateNote(noteId: string, updates: Partial<Note>): Note | undefined {
    const note = this.data.notes.find((n) => n.id === noteId);
    if (!note) return undefined;
    Object.assign(note, updates, { updatedAt: new Date().toISOString() });
    this.save();
    return note;
  }

  deleteNote(noteId: string): boolean {
    const initialLen = this.data.notes.length;
    this.data.notes = this.data.notes.filter((n) => n.id !== noteId);
    if (this.data.notes.length !== initialLen) {
      // Cascade delete summaries and quizzes for this note
      const quizIds = this.data.quizzes.filter((q) => q.noteId === noteId).map((q) => q.id);
      this.data.summaries = this.data.summaries.filter((s) => s.noteId !== noteId);
      this.data.quizzes = this.data.quizzes.filter((q) => q.noteId !== noteId);
      this.data.questions = this.data.questions.filter((q) => !quizIds.includes(q.quizId));
      this.save();
      return true;
    }
    return false;
  }

  // --- Summaries Repository Methods ---
  findSummariesByNoteId(noteId: string): Summary[] {
    return this.data.summaries
      .filter((s) => s.noteId === noteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findSummaryById(summaryId: string): Summary | undefined {
    return this.data.summaries.find((s) => s.id === summaryId);
  }

  createSummary(summary: Omit<Summary, 'id' | 'createdAt'>): Summary {
    const newSummary: Summary = {
      ...summary,
      id: `sum_${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.summaries.push(newSummary);
    this.save();
    return newSummary;
  }

  // --- Quizzes & Questions Repository Methods ---
  findQuizzesByNoteId(noteId: string): Quiz[] {
    return this.data.quizzes
      .filter((q) => q.noteId === noteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findQuizzesByUserId(userId: string): (Quiz & { noteTitle?: string; subject?: string })[] {
    return this.data.quizzes
      .filter((q) => q.userId === userId)
      .map((q) => {
        const note = this.data.notes.find((n) => n.id === q.noteId);
        return {
          ...q,
          noteTitle: note?.title,
          subject: note?.subject,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findQuizById(quizId: string): Quiz | undefined {
    return this.data.quizzes.find((q) => q.id === quizId);
  }

  findQuestionsByQuizId(quizId: string): Question[] {
    return this.data.questions
      .filter((q) => q.quizId === quizId)
      .sort((a, b) => a.questionNumber - b.questionNumber);
  }

  createQuiz(quiz: Omit<Quiz, 'id' | 'createdAt'>, questions: Omit<Question, 'id' | 'quizId'>[]): { quiz: Quiz; questions: Question[] } {
    const quizId = `quiz_${crypto.randomUUID()}`;
    const newQuiz: Quiz = {
      ...quiz,
      id: quizId,
      createdAt: new Date().toISOString(),
    };
    this.data.quizzes.push(newQuiz);

    const newQuestions: Question[] = questions.map((q, idx) => ({
      ...q,
      id: `q_${crypto.randomUUID()}`,
      quizId,
      questionNumber: idx + 1,
    }));
    this.data.questions.push(...newQuestions);

    this.save();
    return { quiz: newQuiz, questions: newQuestions };
  }

  // --- Quiz Attempt Repository Methods ---
  createQuizAttempt(
    attempt: Omit<QuizAttempt, 'id' | 'completedAt'>,
    answers: Omit<QuizAttemptAnswer, 'id' | 'attemptId'>[]
  ): QuizAttempt {
    const attemptId = `att_${crypto.randomUUID()}`;
    const completedAt = new Date().toISOString();

    const newAttempt: QuizAttempt = {
      ...attempt,
      id: attemptId,
      completedAt,
    };
    this.data.quizAttempts.push(newAttempt);

    const newAnswers: QuizAttemptAnswer[] = answers.map((a) => ({
      ...a,
      id: `ans_${crypto.randomUUID()}`,
      attemptId,
    }));
    this.data.quizAttemptAnswers.push(...newAnswers);

    this.save();
    return { ...newAttempt, answers: newAnswers };
  }

  findQuizAttemptsByUserId(userId: string): QuizAttempt[] {
    return this.data.quizAttempts
      .filter((a) => a.userId === userId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }

  findQuizAttemptById(attemptId: string): (QuizAttempt & { answers: QuizAttemptAnswer[] }) | undefined {
    const attempt = this.data.quizAttempts.find((a) => a.id === attemptId);
    if (!attempt) return undefined;
    const answers = this.data.quizAttemptAnswers.filter((ans) => ans.attemptId === attemptId);
    return { ...attempt, answers };
  }

  // --- Analytics Aggregations ---
  getUserAnalytics(userId: string): {
    totalNotes: number;
    totalQuizzesTaken: number;
    averageScorePercentage: number;
    studyTimeMinutes: number;
    recentNotes: Note[];
    recentAttempts: QuizAttempt[];
    scoreTrend: { date: string; score: number; title: string }[];
    subjectDistribution: { subject: string; count: number }[];
    weakTopics: { topic: string; incorrectCount: number; totalCount: number; accuracy: number }[];
  } {
    const userNotes = this.findNotesByUserId(userId);
    const userAttempts = this.findQuizAttemptsByUserId(userId);

    const totalNotes = userNotes.length;
    const totalQuizzesTaken = userAttempts.length;

    const averageScorePercentage =
      totalQuizzesTaken > 0
        ? Math.round(
            userAttempts.reduce((acc, curr) => acc + curr.scorePercentage, 0) / totalQuizzesTaken
          )
        : 0;

    const studyTimeMinutes = Math.round(
      userAttempts.reduce((acc, curr) => acc + curr.timeSpentSeconds, 0) / 60
    );

    // Score trend (last 10 attempts chronologically)
    const scoreTrend = [...userAttempts]
      .reverse()
      .slice(-10)
      .map((att) => ({
        date: new Date(att.completedAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
        score: Math.round(att.scorePercentage),
        title: att.quizTitle,
      }));

    // Subject distribution
    const subjectMap = new Map<string, number>();
    userNotes.forEach((n) => {
      const subj = n.subject || 'General';
      subjectMap.set(subj, (subjectMap.get(subj) || 0) + 1);
    });
    const subjectDistribution = Array.from(subjectMap.entries()).map(([subject, count]) => ({
      subject,
      count,
    }));

    // Weak topics calculation from answers
    const attemptIds = userAttempts.map((a) => a.id);
    const userAnswers = this.data.quizAttemptAnswers.filter((ans) =>
      attemptIds.includes(ans.attemptId)
    );

    const topicStats = new Map<string, { incorrect: number; total: number }>();
    userAnswers.forEach((ans) => {
      const topic = ans.topicTag || 'General';
      const curr = topicStats.get(topic) || { incorrect: 0, total: 0 };
      curr.total += 1;
      if (!ans.isCorrect) {
        curr.incorrect += 1;
      }
      topicStats.set(topic, curr);
    });

    const weakTopics = Array.from(topicStats.entries())
      .map(([topic, stats]) => ({
        topic,
        incorrectCount: stats.incorrect,
        totalCount: stats.total,
        accuracy: Math.round(((stats.total - stats.incorrect) / stats.total) * 100),
      }))
      .sort((a, b) => b.incorrectCount - a.incorrectCount)
      .slice(0, 5);

    return {
      totalNotes,
      totalQuizzesTaken,
      averageScorePercentage,
      studyTimeMinutes,
      recentNotes: userNotes.slice(0, 5),
      recentAttempts: userAttempts.slice(0, 5),
      scoreTrend,
      subjectDistribution,
      weakTopics,
    };
  }
}

export const dbStore = new DatabaseStore();
