import {
  User,
  Note,
  Summary,
  Quiz,
  ClientQuestion,
  QuizAttempt,
  DashboardAnalytics,
  SummaryMode,
  QuizDifficulty,
} from '../types/client.ts';

const TOKEN_KEY = 'studymate_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (netErr: unknown) {
    const msg = netErr instanceof Error ? netErr.message : String(netErr);
    const error = new Error(
      `Cannot connect to Spring Boot backend at http://localhost:8080. Please ensure the backend is running ('cd backend && ./mvnw spring-boot:run' or 'docker compose up'). (${msg})`
    );
    (error as any).status = 0;
    (error as any).code = 'BACKEND_OFFLINE';
    throw error;
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorMsg = data?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    (error as any).status = response.status;
    (error as any).code = data?.errorCode;
    throw error;
  }

  return data as T;
}

export const api = {
  // Health
  getHealth: () => request<{ status: string; geminiConfigured: boolean; service: string }>('/api/health'),

  // Auth
  register: (body: { email: string; password: string; fullName: string }) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getCurrentUser: () => request<User>('/api/auth/me'),

  getAdminUsers: () => request<User[]>('/api/admin/users'),

  // Notes
  getNotes: async (params?: { search?: string; subject?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.subject) searchParams.append('subject', params.subject);
    const qs = searchParams.toString();
    const res = await request<any>(`/api/notes${qs ? `?${qs}` : ''}`);
    if (Array.isArray(res)) {
      return { notes: res as Note[], total: res.length };
    }
    return {
      notes: (res.notes || []) as Note[],
      total: res.total !== undefined ? res.total : (res.notes?.length || 0),
    };
  },

  getNoteById: async (id: string) => {
    const res = await request<any>(`/api/notes/${id}`);
    const noteObj: Note = res.note || res;
    return {
      note: noteObj,
      summaries: (res.summaries || []) as Summary[],
      quizzes: (res.quizzes || []) as Quiz[],
    };
  },

  createNote: async (payload: {
    title: string;
    subject: string;
    fileType: 'pdf' | 'text';
    rawText?: string;
    text?: string;
    fileName?: string;
    fileBase64?: string;
  }) => {
    // Send both rawText and text so any backend signature accepts it
    const body = {
      ...payload,
      text: payload.text || payload.rawText,
      rawText: payload.rawText || payload.text,
    };
    const res = await request<any>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const noteObj: Note = res.note || res;
    return {
      note: noteObj,
      warning: res.warning || noteObj.statusMessage,
    };
  },

  deleteNote: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/notes/${id}`, {
      method: 'DELETE',
    }),

  // Summaries
  generateSummary: async (noteId: string, mode: SummaryMode = 'MEDIUM') => {
    const res = await request<any>('/api/summaries/generate', {
      method: 'POST',
      body: JSON.stringify({ noteId, mode }),
    });
    return { summary: (res.summary || res) as Summary };
  },

  getSummariesForNote: (noteId: string) =>
    request<Summary[]>(`/api/summaries/note/${noteId}`),

  // Quizzes
  generateQuiz: async (noteId: string, difficulty: QuizDifficulty = 'MEDIUM', questionCount: number = 5) => {
    const res = await request<any>('/api/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify({ noteId, difficulty, questionCount }),
    });
    const quizObj = res.quiz || res;
    return {
      quiz: quizObj as Quiz,
      questionCount: res.questionCount || quizObj.questionCount || (quizObj.questions?.length || 0),
    };
  },

  getQuizForTaking: async (quizId: string) => {
    const res = await request<any>(`/api/quizzes/${quizId}/take`);
    return {
      quiz: (res.quiz || res) as Quiz,
      noteTitle: res.noteTitle || res.title || (res.quiz?.title || 'Practice Quiz'),
      subject: res.subject || (res.quiz?.subject || ''),
      questions: (res.questions || res.quiz?.questions || []) as ClientQuestion[],
    };
  },

  submitQuiz: async (payload: {
    quizId: string;
    timeSpentSeconds: number;
    answers: { questionId: string; selectedOptionIndex: number }[];
  }) => {
    const res = await request<any>('/api/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const attemptObj = res.attempt || res;
    return {
      attempt: {
        ...attemptObj,
        id: attemptObj.id || attemptObj.attemptId,
      } as QuizAttempt,
    };
  },

  getQuizHistory: () => request<QuizAttempt[]>('/api/quizzes/history'),

  getQuizAttemptDetails: async (attemptId: string) => {
    const res = await request<any>(`/api/quizzes/attempts/${attemptId}`);
    return {
      ...res,
      id: res.id || res.attemptId,
      answers: res.answers || [],
    } as QuizAttempt;
  },

  // Analytics
  getDashboardAnalytics: async () => {
    const res = await request<any>('/api/analytics/dashboard');
    return {
      totalNotes: Number(res?.totalNotes) || 0,
      totalQuizzesTaken: Number(res?.totalQuizzesTaken) || 0,
      averageScorePercentage: Number(res?.averageScorePercentage) || 0,
      studyTimeMinutes: Number(res?.studyTimeMinutes) || 0,
      recentNotes: Array.isArray(res?.recentNotes) ? res.recentNotes : [],
      recentAttempts: Array.isArray(res?.recentAttempts)
        ? res.recentAttempts
        : Array.isArray(res?.recentQuizzes)
        ? res.recentQuizzes
        : [],
      scoreTrend: Array.isArray(res?.scoreTrend) ? res.scoreTrend : [],
      subjectDistribution: Array.isArray(res?.subjectDistribution) ? res.subjectDistribution : [],
      weakTopics: Array.isArray(res?.weakTopics) ? res.weakTopics : [],
    } as DashboardAnalytics;
  },
};
