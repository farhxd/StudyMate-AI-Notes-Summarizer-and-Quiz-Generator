export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

export type ProcessingStatus = 'PENDING' | 'READY' | 'FAILED';

export interface Note {
  id: string;
  userId: string;
  title: string;
  subject: string;
  fileName?: string;
  fileType: 'pdf' | 'text';
  fileSizeBytes: number;
  rawText: string;
  wordCount: number;
  processingStatus: ProcessingStatus;
  statusMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export type SummaryMode = 'SHORT' | 'MEDIUM' | 'DETAILED';

export interface KeyConcept {
  title: string;
  description: string;
}

export interface DefinitionItem {
  term: string;
  definition: string;
}

export interface FormulaOrTerm {
  name: string;
  formulaOrSyntax: string;
  explanation: string;
}

export interface Summary {
  id: string;
  noteId: string;
  userId: string;
  mode: SummaryMode;
  executiveSummary: string;
  keyConcepts: KeyConcept[];
  importantDefinitions: DefinitionItem[];
  formulasAndTerms: FormulaOrTerm[];
  examTakeaways: string[];
  quickRevision: string;
  limitationsNote?: string;
  modelUsed: string;
  createdAt: string;
}

export type QuizDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Question {
  id: string;
  quizId: string;
  questionNumber: number;
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number; // 0..3 (Server authoritative, never sent during quiz)
  explanation: string;
  topicTag: string;
}

export interface ClientQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  options: [string, string, string, string];
  topicTag: string;
}

export interface Quiz {
  id: string;
  noteId: string;
  userId: string;
  title: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  createdAt: string;
}

export interface QuizAttemptAnswer {
  id: string;
  attemptId: string;
  questionId: string;
  selectedOptionIndex: number;
  isCorrect: boolean;
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  topicTag: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  quizTitle: string;
  subject: string;
  difficulty: QuizDifficulty;
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  timeSpentSeconds: number;
  completedAt: string;
  answers?: QuizAttemptAnswer[];
}

export interface DashboardAnalytics {
  totalNotes: number;
  totalQuizzesTaken: number;
  averageScorePercentage: number;
  studyTimeMinutes: number;
  recentNotes: Note[];
  recentAttempts: QuizAttempt[];
  scoreTrend: { date: string; score: number; title: string }[];
  subjectDistribution: { subject: string; count: number }[];
  weakTopics: { topic: string; incorrectCount: number; totalCount: number; accuracy: number }[];
}
