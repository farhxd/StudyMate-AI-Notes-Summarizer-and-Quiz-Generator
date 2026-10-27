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
    this.data = {
      users: [],
      notes: [],
      summaries: [],
      quizzes: [],
      questions: [],
      quizAttempts: [],
      quizAttemptAnswers: [],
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

  deleteQuiz(quizId: string): boolean {
    const initialLen = this.data.quizzes.length;
    this.data.quizzes = this.data.quizzes.filter((q) => q.id !== quizId);
    this.data.questions = this.data.questions.filter((q) => q.quizId !== quizId);
    if (this.data.quizzes.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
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
