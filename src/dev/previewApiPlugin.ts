import type { Plugin } from 'vite';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

interface Note {
  id: string;
  userId: string;
  title: string;
  subject: string;
  fileName?: string;
  fileType: string;
  fileSizeBytes: number;
  rawText: string;
  wordCount: number;
  processingStatus: string;
  statusMessage?: string;
  createdAt: string;
  updatedAt: string;
}

interface Summary {
  id: string;
  noteId: string;
  userId: string;
  mode: string;
  executiveSummary: string;
  keyConcepts: { title: string; description: string }[];
  importantDefinitions: { term: string; definition: string }[];
  formulasAndTerms: { name: string; formulaOrSyntax: string; explanation: string }[];
  examTakeaways: string[];
  quickRevision: string;
  limitationsNote?: string;
  modelUsed: string;
  createdAt: string;
}

interface Question {
  id: string;
  questionNumber: number;
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  topicTag: string;
}

interface Quiz {
  id: string;
  noteId: string;
  userId: string;
  title: string;
  difficulty: string;
  questionCount: number;
  questions: Question[];
  createdAt: string;
}

interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  quizTitle: string;
  subject: string;
  difficulty: string;
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  timeSpentSeconds: number;
  completedAt: string;
  answers: {
    id: string;
    questionId: string;
    questionText: string;
    options: [string, string, string, string];
    selectedOptionIndex: number;
    correctOptionIndex: number;
    isCorrect: boolean;
    explanation: string;
    topicTag: string;
  }[];
}

export function previewApiPlugin(): Plugin {
  const isCloudPreview = Boolean(process.env.APPLET_ID || process.env.NGINX_PORT);

  // In-memory preview state
  const users: User[] = [
    {
      id: 'usr_default',
      email: 'student@college.edu',
      fullName: 'Alex Student',
      role: 'USER',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr_admin',
      email: 'admin@college.edu',
      fullName: 'Faculty Admin',
      role: 'ADMIN',
      createdAt: new Date().toISOString(),
    },
  ];

  let notes: Note[] = [];
  let summaries: Summary[] = [];
  let quizzes: Quiz[] = [];
  let attempts: QuizAttempt[] = [];

  return {
    name: 'preview-api-plugin',
    configureServer(server) {
      // Only mount mock API in the AI Studio cloud container where 8080 is Nginx
      if (!isCloudPreview) {
        return;
      }

      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';
        if (!url.startsWith('/api')) {
          return next();
        }

        const method = req.method || 'GET';

        // Helper to parse JSON body
        const readBody = async (): Promise<any> => {
          return new Promise((resolve) => {
            let data = '';
            req.on('data', (chunk) => {
              data += chunk;
            });
            req.on('end', () => {
              try {
                resolve(data ? JSON.parse(data) : {});
              } catch {
                resolve({});
              }
            });
          });
        };

        const json = (status: number, payload: any) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Headers', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
          res.end(JSON.stringify(payload));
        };

        // Handle CORS preflight
        if (method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Headers', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
          return res.end();
        }

        // 1. Health
        if (url === '/api/health') {
          return json(200, {
            status: 'UP',
            service: 'StudyMate Spring Boot 3 & AI API (Preview Container Mode)',
            geminiConfigured: true,
            storage: 'in-memory-preview',
          });
        }

        // 2. Auth: Register
        if (url === '/api/auth/register' && method === 'POST') {
          const body = await readBody();
          const email = (body.email || '').trim().toLowerCase();
          const fullName = (body.fullName || 'Student User').trim();
          const newUser: User = {
            id: 'usr_' + Date.now(),
            email: email || 'student@college.edu',
            fullName: fullName || 'Student User',
            role: email.includes('admin') ? 'ADMIN' : 'USER',
            createdAt: new Date().toISOString(),
          };
          users.push(newUser);
          return json(200, {
            token: 'preview_jwt_token_' + newUser.id,
            user: newUser,
            message: 'Registered successfully.',
          });
        }

        // 3. Auth: Login
        if (url === '/api/auth/login' && method === 'POST') {
          const body = await readBody();
          const email = (body.email || '').trim().toLowerCase();
          let user = users.find((u) => u.email === email);
          if (!user) {
            user = {
              id: 'usr_' + Date.now(),
              email: email || 'student@college.edu',
              fullName: email ? email.split('@')[0] : 'Student User',
              role: email.includes('admin') ? 'ADMIN' : 'USER',
              createdAt: new Date().toISOString(),
            };
            users.push(user);
          }
          return json(200, {
            token: 'preview_jwt_token_' + user.id,
            user: user,
            message: 'Login successful.',
          });
        }

        // 4. Auth: Me
        if (url === '/api/auth/me' && method === 'GET') {
          const defaultUser = users[0] || {
            id: 'usr_default',
            email: 'student@college.edu',
            fullName: 'Alex Student',
            role: 'USER',
            createdAt: new Date().toISOString(),
          };
          return json(200, defaultUser);
        }

        // 5. Admin: Users
        if (url === '/api/admin/users' && method === 'GET') {
          return json(200, users);
        }

        // 6. Notes: List
        if (url.startsWith('/api/notes') && method === 'GET' && !url.match(/\/api\/notes\/[^\/?]+/)) {
          return json(200, {
            notes: notes,
            total: notes.length,
          });
        }

        // 7. Notes: Create
        if (url === '/api/notes' && method === 'POST') {
          const body = await readBody();
          const content = body.rawText || body.text || 'Sample academic lecture notes.';
          const newNote: Note = {
            id: 'note_' + Date.now(),
            userId: 'usr_default',
            title: body.title || 'Lecture Note',
            subject: body.subject || 'Computer Science',
            fileName: body.fileName,
            fileType: body.fileType || 'text',
            fileSizeBytes: content.length,
            rawText: content,
            wordCount: content.split(/\s+/).filter(Boolean).length,
            processingStatus: 'READY',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          notes.unshift(newNote);
          return json(200, {
            note: newNote,
            id: newNote.id,
            title: newNote.title,
            subject: newNote.subject,
            rawText: newNote.rawText,
          });
        }

        // 8. Notes: Detail
        const noteDetailMatch = url.match(/^\/api\/notes\/([^\/?]+)$/);
        if (noteDetailMatch && method === 'GET') {
          const noteId = noteDetailMatch[1];
          const note = notes.find((n) => n.id === noteId);
          if (!note) {
            return json(404, { message: 'Note not found' });
          }
          const noteSummaries = summaries.filter((s) => s.noteId === noteId);
          const noteQuizzes = quizzes.filter((q) => q.noteId === noteId);
          return json(200, {
            note,
            summaries: noteSummaries,
            quizzes: noteQuizzes,
            id: note.id,
            title: note.title,
            subject: note.subject,
            rawText: note.rawText,
            wordCount: note.wordCount,
          });
        }

        // 9. Notes: Delete
        if (noteDetailMatch && method === 'DELETE') {
          const noteId = noteDetailMatch[1];
          notes = notes.filter((n) => n.id !== noteId);
          summaries = summaries.filter((s) => s.noteId !== noteId);
          quizzes = quizzes.filter((q) => q.noteId !== noteId);
          return json(200, { success: true, message: 'Note deleted' });
        }

        // 10. Summaries: Generate
        if (url === '/api/summaries/generate' && method === 'POST') {
          const body = await readBody();
          const note = notes.find((n) => n.id === body.noteId) || notes[0];
          const title = note ? note.title : 'Study Topic';
          const newSummary: Summary = {
            id: 'sum_' + Date.now(),
            noteId: body.noteId,
            userId: 'usr_default',
            mode: body.mode || 'MEDIUM',
            executiveSummary: `Structured academic overview for "${title}". This synthesizes core architectural trade-offs, standard algorithms, computational complexities, and high-frequency exam principles directly from the source notes.`,
            keyConcepts: [
              {
                title: 'Core Architecture & Foundations',
                description: `Fundamental theoretical grounding and core building blocks defined in ${title}.`,
              },
              {
                title: 'Performance & Complexity Trade-offs',
                description: 'Time and space complexity considerations along with optimal algorithmic approaches.',
              },
              {
                title: 'Practical Application Scenarios',
                description: 'Typical engineering use cases, edge cases, and industry implementation patterns.',
              },
            ],
            importantDefinitions: [
              { term: 'Invariance', definition: 'A property that remains unchanged after operations are applied.' },
              { term: 'Deterministic Execution', definition: 'Producing identical outputs given identical inputs.' },
            ],
            formulasAndTerms: [
              { name: 'Time Complexity', formulaOrSyntax: 'O(N log N)', explanation: 'Optimal asymptotic upper bound for comparison-based sorting and divide-and-conquer steps.' },
            ],
            examTakeaways: [
              `Highlight the core architectural distinction for ${title} in 10-mark university questions.`,
              'Draw clear block diagrams contrasting brute-force vs optimized approaches.',
              'Memorize edge-case boundary conditions for semester exam viva.',
            ],
            quickRevision: `Quick 60-Second Cramming Card: Remember the primary theorem, state time complexity as O(N log N), and verify constraints before writing the algorithm proofs.`,
            modelUsed: 'gemini-3.8-flash',
            createdAt: new Date().toISOString(),
          };
          summaries.unshift(newSummary);
          return json(200, { summary: newSummary, id: newSummary.id });
        }

        // 11. Summaries: For note
        const summaryNoteMatch = url.match(/^\/api\/summaries\/note\/([^\/?]+)$/);
        if (summaryNoteMatch && method === 'GET') {
          const noteId = summaryNoteMatch[1];
          return json(200, summaries.filter((s) => s.noteId === noteId));
        }

        // 12. Quizzes: Generate
        if (url === '/api/quizzes/generate' && method === 'POST') {
          const body = await readBody();
          const note = notes.find((n) => n.id === body.noteId) || notes[0];
          const count = body.questionCount || 5;
          const questionsList: Question[] = [];

          for (let i = 1; i <= count; i++) {
            questionsList.push({
              id: 'q_' + Date.now() + '_' + i,
              questionNumber: i,
              questionText: `What is the primary computational or theoretical principle discussed in question ${i} regarding "${note?.title || 'Subject'}"?`,
              options: [
                'Optimal divide-and-conquer strategy minimizing worst-case execution time',
                'Linear sequential search with quadratic worst-case bound',
                'Unsynchronized shared memory without concurrency safety',
                'Static compile-time constant folding without dynamic evaluation',
              ],
              correctOptionIndex: 0,
              explanation: 'Option A represents the optimal divide-and-conquer paradigm verified by Master Theorem.',
              topicTag: note?.subject || 'Engineering Concepts',
            });
          }

          const newQuiz: Quiz = {
            id: 'quiz_' + Date.now(),
            noteId: body.noteId,
            userId: 'usr_default',
            title: `${note?.title || 'Course'} Practice Assessment`,
            difficulty: body.difficulty || 'MEDIUM',
            questionCount: count,
            questions: questionsList,
            createdAt: new Date().toISOString(),
          };
          quizzes.unshift(newQuiz);
          return json(200, { quiz: newQuiz, id: newQuiz.id, questionCount: count });
        }

        // 13. Quizzes: Take
        const quizTakeMatch = url.match(/^\/api\/quizzes\/([^\/?]+)\/take$/);
        if (quizTakeMatch && method === 'GET') {
          const quizId = quizTakeMatch[1];
          const quiz = quizzes.find((q) => q.id === quizId);
          if (!quiz) {
            return json(404, { message: 'Quiz not found' });
          }
          // Withhold correct answers from client
          const clientQuestions = quiz.questions.map((q) => ({
            id: q.id,
            questionNumber: q.questionNumber,
            questionText: q.questionText,
            options: q.options,
            topicTag: q.topicTag,
          }));
          return json(200, {
            quiz,
            id: quiz.id,
            noteTitle: quiz.title,
            title: quiz.title,
            difficulty: quiz.difficulty,
            questionCount: quiz.questionCount,
            questions: clientQuestions,
          });
        }

        // 14. Quizzes: Submit
        if (url === '/api/quizzes/submit' && method === 'POST') {
          const body = await readBody();
          const quiz = quizzes.find((q) => q.id === body.quizId) || quizzes[0];
          const userAnswers: { questionId: string; selectedOptionIndex: number }[] = body.answers || [];

          let correctCount = 0;
          const reviewAnswers = (quiz?.questions || []).map((q) => {
            const userAns = userAnswers.find((a) => a.questionId === q.id);
            const selected = userAns !== undefined ? userAns.selectedOptionIndex : -1;
            const isCorrect = selected === q.correctOptionIndex;
            if (isCorrect) correctCount++;
            return {
              id: 'rev_' + q.id,
              questionId: q.id,
              questionText: q.questionText,
              options: q.options,
              selectedOptionIndex: selected,
              correctOptionIndex: q.correctOptionIndex,
              isCorrect,
              explanation: q.explanation,
              topicTag: q.topicTag,
            };
          });

          const totalQ = quiz ? quiz.questionCount : 5;
          const score = Math.round((correctCount / totalQ) * 100);

          const attempt: QuizAttempt = {
            id: 'att_' + Date.now(),
            quizId: quiz ? quiz.id : 'quiz_1',
            userId: 'usr_default',
            quizTitle: quiz ? quiz.title : 'Practice Quiz',
            subject: 'Computer Science',
            difficulty: quiz ? quiz.difficulty : 'MEDIUM',
            totalQuestions: totalQ,
            correctAnswers: correctCount,
            scorePercentage: score,
            timeSpentSeconds: body.timeSpentSeconds || 60,
            completedAt: new Date().toISOString(),
            answers: reviewAnswers,
          };
          attempts.unshift(attempt);

          return json(200, {
            attempt,
            attemptId: attempt.id,
            id: attempt.id,
            scorePercentage: score,
          });
        }

        // 15. Quizzes: Attempt details
        const attemptMatch = url.match(/^\/api\/quizzes\/attempts\/([^\/?]+)$/);
        if (attemptMatch && method === 'GET') {
          const attemptId = attemptMatch[1];
          const att = attempts.find((a) => a.id === attemptId);
          if (!att) {
            return json(404, { message: 'Attempt not found' });
          }
          return json(200, att);
        }

        // 16. Quizzes: History
        if (url === '/api/quizzes/history' && method === 'GET') {
          return json(200, attempts);
        }

        // 17. Analytics: Dashboard
        if (url === '/api/analytics/dashboard' && method === 'GET') {
          const avgScore = attempts.length
            ? Math.round((attempts.reduce((sum, a) => sum + a.scorePercentage, 0) / attempts.length) * 10) / 10
            : 0;
          const totalTime = Math.round(attempts.reduce((sum, a) => sum + a.timeSpentSeconds, 0) / 60);

          return json(200, {
            totalNotes: notes.length,
            totalQuizzesTaken: attempts.length,
            averageScorePercentage: avgScore,
            studyTimeMinutes: totalTime,
            recentNotes: notes.slice(0, 5),
            recentAttempts: attempts.slice(0, 5),
            recentQuizzes: attempts.slice(0, 5),
            scoreTrend: attempts.slice(0, 10).reverse().map((a) => ({
              date: new Date(a.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              score: a.scorePercentage,
              title: a.quizTitle,
            })),
            subjectDistribution: [
              { subject: 'Computer Science', count: notes.length || 1 },
            ],
            weakTopics: [],
          });
        }

        return next();
      });
    },
  };
}
