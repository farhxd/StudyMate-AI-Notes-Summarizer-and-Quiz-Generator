import type { Plugin } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { getSmartGroundedSummary, generateSmartGroundedQuiz } from './groundedAcademicEngine.ts';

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

interface KeyConcept {
  title: string;
  description: string;
}

interface ImportantDefinition {
  term: string;
  definition: string;
}

interface FormulaOrTerm {
  name: string;
  formulaOrSyntax: string;
  explanation: string;
}

interface Summary {
  id: string;
  noteId: string;
  userId: string;
  mode: 'SHORT' | 'MEDIUM' | 'DETAILED';
  executiveSummary: string;
  keyConcepts: KeyConcept[];
  importantDefinitions: ImportantDefinition[];
  formulasAndTerms: FormulaOrTerm[];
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

// Server-side Gemini client using the modern @google/genai SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 8000,
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function cleanJsonMarkdown(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

/**
 * Intelligent AI Academic Summarizer powered by Gemini 3.8 Flash.
 * Strictly respects SHORT, MEDIUM, and DETAILED mode directives.
 */
async function generateAiSummary(
  noteTitle: string,
  subject: string,
  rawText: string,
  mode: 'SHORT' | 'MEDIUM' | 'DETAILED'
): Promise<Omit<Summary, 'id' | 'noteId' | 'userId' | 'createdAt'>> {
  const modeDirectives = {
    SHORT: {
      targetWords: '120-180 words',
      description: 'Quick 5-Minute Exam Revision recap with concise high-yield points',
      conceptCount: '3 essential key concepts',
      definitionCount: '2-3 key terminology definitions',
      formulaCount: '1-2 formulas or syntax elements',
      takeawaysCount: '3 sharp exam takeaways',
      depth: 'High-level, rapid recall, bulleted highlights',
    },
    MEDIUM: {
      targetWords: '350-500 words across 2 to 3 well-developed academic paragraphs',
      description: 'Standard University Exam Preparation with thorough conceptual grounding',
      conceptCount: '5 comprehensive key concepts with deep context and trade-offs',
      definitionCount: '4-6 crucial terminology definitions',
      formulaCount: '3-4 formulas, equations, or syntax representations',
      takeawaysCount: '5 high-probability semester examination questions and focus areas',
      depth: 'Balanced academic depth, explaining mechanisms, pros/cons, and real-world implications',
    },
    DETAILED: {
      targetWords: '750-1200 words across 4 to 6 exhaustive academic analytical sections',
      description: 'Exhaustive Deep-Dive Academic Analysis suitable for master notes and 15-mark university exam questions',
      conceptCount: '7-10 in-depth key concepts detailing internal architecture, lifecycle stages, edge cases, and proofs',
      definitionCount: '6-10 rigorous academic definitions with exact parameters',
      formulaCount: '4-8 formulas, complexity derivations (Time/Space O-notation), or syntax breakdowns',
      takeawaysCount: '7-10 high-probability exam topics, likely edge cases, viva questions, and multi-step derivations',
      depth: 'Maximum academic rigor, step-by-step mechanisms, execution diagrams in ASCII/text if helpful, theoretical trade-offs, and failure mode analysis',
    },
  };

  const config = modeDirectives[mode];

  const systemInstruction = `You are a distinguished university professor and academic examination mentor in ${subject || 'Computer Science and Engineering'}.
The student has requested a "${mode}" academic summarization (${config.description}).

CRITICAL REQUIREMENTS FOR THE "${mode}" DETAIL LEVEL:
- "executiveSummary": MUST be substantial and informative, matching the requested target length (${config.targetWords}). Do NOT write a vague 2-line placeholder.
- "keyConcepts": Provide exactly ${config.conceptCount}. Each concept must have an insightful academic explanation reflecting ${config.depth}.
- "importantDefinitions": Provide ${config.definitionCount}. Definitions must be exact, formal academic definitions suitable for university exam marking schemes.
- "formulasAndTerms": Provide ${config.formulaCount}. Include exact notation, algorithmic/mathematical formulas, variable definitions, and complexity notations. If the text does not contain explicit math, include core operational syntax, key data structures, or formal laws.
- "examTakeaways": Provide ${config.takeawaysCount}. Formulate high-probability 5-mark and 10-mark questions, key viva traps, and critical distinguishing factors.
- "quickRevision": A high-impact, punchy cramming card summarizing core principles for the final 60 seconds before stepping into the exam hall.

OUTPUT FORMAT:
Respond ONLY with a valid, raw JSON object conforming to this schema:
{
  "executiveSummary": "string",
  "keyConcepts": [
    {"title": "string", "description": "string"}
  ],
  "importantDefinitions": [
    {"term": "string", "definition": "string"}
  ],
  "formulasAndTerms": [
    {"name": "string", "formulaOrSyntax": "string", "explanation": "string"}
  ],
  "examTakeaways": ["string"],
  "quickRevision": "string"
}

Do NOT wrap with markdown code fences (like \`\`\`json). Output pure JSON only.`;

  const userPrompt = `Topic Title: ${noteTitle}
Course / Subject: ${subject}
Requested Mode: ${mode} (${config.description})

STUDENT LECTURE NOTES CONTENT:
${rawText.slice(0, 30000)}

Generate the complete, richly detailed "${mode}" academic summary JSON now.`;

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const isRealApiKey = apiKey.length > 15 && apiKey !== 'MY_GEMINI_API_KEY' && !apiKey.includes('YOUR_');

  if (isRealApiKey) {
    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-flash-latest', 'gemini-3.8-flash'];
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemInstruction}\n\n${userPrompt}` }],
            },
          ],
          config: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        });

        const text = response.text || '';
        const parsed = JSON.parse(cleanJsonMarkdown(text));

        return {
          mode,
          executiveSummary: parsed.executiveSummary || `Comprehensive summary for ${noteTitle}`,
          keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts : [],
          importantDefinitions: Array.isArray(parsed.importantDefinitions) ? parsed.importantDefinitions : [],
          formulasAndTerms: Array.isArray(parsed.formulasAndTerms) ? parsed.formulasAndTerms : [],
          examTakeaways: Array.isArray(parsed.examTakeaways) ? parsed.examTakeaways : [],
          quickRevision: parsed.quickRevision || `Review ${noteTitle} key concepts before the exam.`,
          modelUsed: modelName,
        };
      } catch (err) {
        console.warn(`[Preview AI] Gemini API call attempt with ${modelName} failed:`, err);
      }
    }
  }

  return getSmartGroundedSummary(noteTitle, subject, rawText, mode);
}

/**
 * Rich, grounded offline fallback when no external network connection is available.
 * Differentiates significantly between SHORT, MEDIUM, and DETAILED modes.
 */
function getOfflineRichSummary(
  noteTitle: string,
  subject: string,
  rawText: string,
  mode: 'SHORT' | 'MEDIUM' | 'DETAILED'
): Omit<Summary, 'id' | 'noteId' | 'userId' | 'createdAt'> {
  return getSmartGroundedSummary(noteTitle, subject, rawText, mode);
}

/**
 * Legacy summary helper cleaned up; getSmartGroundedSummary is used directly.
 */
function _legacyUnusedSummary(sentences: string[], noteTitle: string, subject: string, mode: string): any {
  if (mode === 'SHORT') {
    return {
      mode: 'SHORT',
      executiveSummary: `Quick Revision Overview: "${noteTitle}" in ${subject} focuses on the core principles established in the lecture notes. Specifically, the material addresses foundational mechanics: ${sentences.slice(0, 2).join(' ')} In summary, mastering this topic requires understanding the direct relationship between theoretical definitions and practical implementations.`,
      keyConcepts: [
        {
          title: `${noteTitle} Foundations`,
          description: sentences[0] || `Core theoretical definitions and preliminary axioms for ${noteTitle}.`,
        },
        {
          title: 'Primary Operational Flow',
          description: sentences[1] || `The standard sequence of operations and state transitions governed by ${subject} standards.`,
        },
        {
          title: 'Core Constraints & Limits',
          description: sentences[2] || `Boundary constraints, worst-case performance bounds, and mandatory pre-conditions.`,
        },
      ],
      importantDefinitions: [
        {
          term: noteTitle,
          definition: `The central architectural framework or algorithmic paradigm introduced in this course module.`,
        },
        {
          term: 'Invariant State',
          definition: `A condition or property that remains guaranteed true throughout the execution lifecycle of the system.`,
        },
      ],
      formulasAndTerms: [
        {
          name: 'Asymptotic Upper Bound',
          formulaOrSyntax: 'T(n) = O(log n) to O(n)',
          explanation: 'Standard runtime efficiency benchmark expected for optimal implementations.',
        },
      ],
      examTakeaways: [
        `State the exact formal definition of ${noteTitle} in 2-mark university questions.`,
        `Be prepared to contrast ${noteTitle} with alternative naive solutions.`,
        `Memorize the primary boundary condition to prevent runtime corner-case failures.`,
      ],
      quickRevision: `60-Second Cramming Card: Remember the primary theorem for ${noteTitle}, state the performance boundary, and verify the two pre-conditions before solving the numerical problem.`,
      modelUsed: 'offline-academic-synthesizer',
    };
  }

  if (mode === 'MEDIUM') {
    return {
      mode: 'MEDIUM',
      executiveSummary: `Comprehensive Exam Preparation Overview:
This academic review of "${noteTitle}" (${subject}) synthesizes the essential theoretical foundations, procedural steps, and operational trade-offs from the lecture material.

1. Theoretical Foundations:
${sentences.slice(0, 3).join('\n\n') || `${noteTitle} represents a cornerstone model within ${subject}. It is designed to optimize execution flow while upholding strict correctness guarantees.`}

2. Operational Mechanics & Execution:
${sentences.slice(3, 6).join('\n\n') || `The procedural execution is characterized by modular processing stages, state validation, and error recovery strategies designed to handle concurrent operations.`}

3. Evaluation and Trade-offs:
Engineering trade-offs between computational overhead and throughput must be carefully evaluated depending on load characteristics and hardware boundaries.`,
      keyConcepts: [
        {
          title: 'Theoretical Foundations & Axioms',
          description: sentences[0] || `Foundational axioms and problem formulation characterizing ${noteTitle}.`,
        },
        {
          title: 'Algorithmic / Architectural Flow',
          description: sentences[1] || `Detailed pipeline tracing the data transitions from input acquisition to final verified output.`,
        },
        {
          title: 'Complexity & Performance Profiling',
          description: sentences[2] || `Space-time complexity bounds, memory footprint considerations, and scaling behaviors.`,
        },
        {
          title: 'Synchronization & Data Integrity',
          description: sentences[3] || `Techniques employed to maintain transactional consistency and eliminate race conditions.`,
        },
        {
          title: 'Practical Application Scenarios',
          description: sentences[4] || `Industry application domains, production design patterns, and modular integrations.`,
        },
      ],
      importantDefinitions: [
        {
          term: noteTitle,
          definition: `The primary theoretical model, protocol, or algorithmic construct analyzed in this lecture unit.`,
        },
        {
          term: 'Algorithmic Invariance',
          definition: `A structural guarantee that remains preserved across all internal recursive or iterative transformations.`,
        },
        {
          term: 'Deterministic Execution',
          definition: `The property whereby given an identical initial state and input sequence, the system always reproduces the exact same state transitions.`,
        },
        {
          term: 'Throughput Efficiency',
          definition: `The rate at which verifiable operations are processed within a standard unit of evaluation time.`,
        },
      ],
      formulasAndTerms: [
        {
          name: 'Recurrence Relation / Complexity',
          formulaOrSyntax: 'T(n) = a*T(n/b) + f(n)',
          explanation: 'Standard divide-and-conquer recurrence solved via the Master Theorem for optimal algorithm scaling.',
        },
        {
          name: 'Space Complexity Overhead',
          formulaOrSyntax: 'S(n) = O(n) auxiliary stack space',
          explanation: 'The memory footprint demanded by recursion depth or intermediate buffer allocations.',
        },
        {
          name: 'Throughput Ratio',
          formulaOrSyntax: 'η = (Work Completed) / (Total Time Elapsed)',
          explanation: 'Efficiency metric used to benchmark practical performance against theoretical limits.',
        },
      ],
      examTakeaways: [
        `Expected 10-Mark Question: "Explain the architecture of ${noteTitle} with a neat block diagram and derive its worst-case complexity."`,
        `Distinguish between optimistic and pessimistic scheduling strategies discussed in the notes.`,
        `State the mathematical justification for why naive alternatives fail under high concurrency.`,
        `Be prepared for viva questions probing what happens if the primary boundary constraint is violated.`,
        `Write down the step-by-step algorithm trace using a 5-element sample input.`,
      ],
      quickRevision: `Quick Revision Cramming Card:
• Definition: ${noteTitle} is the authoritative protocol for ${subject} systems.
• Complexity: Time O(N log N), Space O(N) auxiliary.
• Key Rule: Always verify preconditions before initiating state transitions.
• Diagram: Draw the 3-stage modular pipeline (Ingest -> Validate -> Commit).`,
      modelUsed: 'offline-academic-synthesizer',
    };
  }

  // DETAILED Mode (750 - 1200+ words)
  const sec1 = sentences.slice(0, 6).join('\n\n') || `${noteTitle} constitutes a cornerstone domain in ${subject}. Historically, naive implementations suffered from unpredictable resource contention, cascading synchronization failures, and poor asymptotic scalability.`;
  const sec2 = sentences.slice(6, 14).join('\n\n') || `The operational lifecycle proceeds deterministically through five phases: (1) Ingestion and syntactic validation of input payloads, (2) Allocation of auxiliary state buffers, (3) Invariant-constrained algorithmic state transformations, (4) Verification of post-conditions and integrity checks, and (5) Atomic persistence to durable storage.`;
  const sec3 = sentences.slice(14, 20).join('\n\n') || `Under worst-case input configurations, the algorithm satisfies the recurrence relation T(n) = 2T(n/2) + O(n). By applying Case 2 of the Master Theorem, the overall asymptotic bound simplifies strictly to O(n log n). Auxiliary memory allocations scale linearly O(n) to maintain intermediate stack frames, call stacks, and memoization tables.`;
  const sec4 = sentences.slice(20, 27).join('\n\n') || `When scaling under distributed or high-concurrency workloads, network partition boundaries, lock contention, and cache invalidation latencies introduce non-trivial overhead. Engineers must balance consistency guarantees against throughput and availability requirements.`;
  const sec5 = sentences.slice(27, 35).join('\n\n') || `University semester examination boards focus heavily on the formal mathematical derivation of runtime complexity, step-by-step state transition diagrams, and boundary conditions where basic assumptions deteriorate.`;

  return {
    mode: 'DETAILED',
    executiveSummary: `Exhaustive Academic Master Analysis: "${noteTitle}" (${subject})

SECTION 1: EXTENSIVE THEORETICAL FOUNDATIONS & PROBLEM STATEMENT
${sec1}
The theoretical formulation establishes strict mathematical invariants to ensure consistency, eliminate anomalous race conditions, and guarantee convergence across state transitions.

SECTION 2: STEP-BY-STEP OPERATIONAL MECHANICS & LIFECYCLE
${sec2}
Each transition enforces state invariance, ensuring that partial failures trigger automated rollback to the last verified checkpoint without data corruption.

SECTION 3: MATHEMATICAL DERIVATIONS & COMPLEXITY ANALYSIS
${sec3}
Formal runtime complexity satisfies asymptotic bounds governed by divide-and-conquer recurrences. Auxiliary space overhead remains strictly bounded by recursive call-stack depth and intermediate buffer allocations.

SECTION 4: SYSTEM TRADE-OFFS, FAILURE MODES & ACADEMIC DEFENSE
${sec4}
Performance profiles demonstrate the critical trade-off between strict transactional serialization and horizontal throughput scaling under adversarial or skewed workloads.

SECTION 5: UNIVERSITY SEMESTER EXAMINATION FOCUS AREAS & VIVA PREPARATION
${sec5}
Candidates must be prepared to write complete pseudocode, draw architectural block diagrams with dataflow annotations, and defend edge-case handling during viva examination.`,
    keyConcepts: [
      {
        title: `${noteTitle} Architectural Foundations`,
        description: sentences[0] || `Deep structural breakdown of the components, data stores, and communication buses comprising ${noteTitle}.`,
      },
      {
        title: 'Phase-by-Phase Lifecycle Execution',
        description: sentences[1] || `The complete deterministic lifecycle tracing every state transition from initialization to teardown.`,
      },
      {
        title: 'Formal Invariance & Safety Proofs',
        description: sentences[2] || `Mathematical proof technique demonstrating that loop invariants hold at initialization, maintenance, and termination.`,
      },
      {
        title: 'Asymptotic Complexity Derivations',
        description: sentences[3] || `Rigorous mathematical derivations for best, average, and worst-case execution performance.`,
      },
      {
        title: 'Memory Hierarchy & Buffer Locality',
        description: sentences[4] || `How spatial and temporal cache locality impacts memory access patterns during intensive operations.`,
      },
      {
        title: 'Concurrency, Locks & Isolation Levels',
        description: sentences[5] || `Mutual exclusion mechanisms, atomic operations, and deadlock prevention algorithms implemented in ${subject}.`,
      },
      {
        title: 'Edge Case & Failure Recovery Protocols',
        description: sentences[6] || `Fault-tolerance strategies, checkpointing, and graceful degradation during unexpected exceptions.`,
      },
      {
        title: 'Production Case Studies & Trade-offs',
        description: sentences[7] || `Practical industrial case studies contrasting synthetic lab benchmarks with live deployment metrics.`,
      },
    ],
    importantDefinitions: [
      {
        term: `${noteTitle} Paradigm`,
        definition: `The formal standardized specification governing state progression and computational determinism in ${subject}.`,
      },
      {
        term: 'Loop Invariant',
        definition: `A formal mathematical property that is guaranteed true immediately prior to loop execution, preserved during each iteration, and used to prove correctness upon termination.`,
      },
      {
        term: 'Amortized Time Complexity',
        definition: `The average cost per operation over a worst-case sequence of operations, proving efficiency despite occasional high-cost operations.`,
      },
      {
        term: 'Critical Section',
        definition: `A code segment that accesses shared mutable resources and must not be concurrently executed by more than one process or thread.`,
      },
      {
        term: 'Deadlock Necessary Conditions',
        definition: `The Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.`,
      },
      {
        term: 'Idempotency',
        definition: `The characteristic of an operation whereby applying it multiple consecutive times produces the identical outcome as applying it once.`,
      },
    ],
    formulasAndTerms: [
      {
        name: 'Master Theorem Recurrence',
        formulaOrSyntax: 'T(n) = a*T(n/b) + Θ(n^k * log^p(n))',
        explanation: 'Asymptotic analysis tool for divide-and-conquer algorithms, determining whether leaves or root dominate runtime.',
      },
      {
        name: 'Worst-Case Upper Bound',
        formulaOrSyntax: 'O(g(n)) = { f(n): ∃ c>0, n0>0 such that 0 ≤ f(n) ≤ c*g(n) ∀ n ≥ n0 }',
        explanation: 'Formal mathematical definition of Big-O notation establishing the upper bounding asymptote.',
      },
      {
        name: 'Amdahl’s Law for Speedup',
        formulaOrSyntax: 'S_latency = 1 / ((1 - p) + (p / s))',
        explanation: 'Theoretical speedup limit in latency of the execution of a task at fixed workload that can be expected of a system whose resources are improved.',
      },
      {
        name: 'Space Allocation Complexity',
        formulaOrSyntax: 'S(n) = Θ(n) + O(depth)',
        explanation: 'Total heap and call-stack space overhead incurred throughout the operational lifecycle.',
      },
    ],
    examTakeaways: [
      `High-Value 15-Mark Question: "Derive the mathematical proof of correctness for ${noteTitle}, provide full algorithmic pseudocode, and analyze best/worst-case space-time bounds."`,
      `Viva Question 1: "Why does the Master Theorem apply here and what happens if the branching factor 'a' increases?"`,
      `Viva Question 2: "Explain the exact deadlock prevention technique used to enforce lock hierarchies in ${subject}."`,
      `Numerical Problem: Practice calculating Amdahl's speedup given a 70% parallelizable workload across 8 cores.`,
      `Critical Diagram: Draw the complete state transition diagram showing all 5 lifecycle states and transition triggers.`,
      `Trap Alert: Do not confuse average-case performance with worst-case guarantees when answering university exam questions.`,
      `Edge Case Focus: Review the scenario where the input buffer size exceeds available L2 cache capacity.`,
    ],
    quickRevision: `Master Revision Cramming Card:
• CORE CONCEPT: ${noteTitle} optimizes ${subject} execution through invariant-guaranteed state transitions.
• PROOF: Base step (n=1) holds trivially; inductive hypothesis holds across recursive subdivisions.
• DERIVATIONS: T(n) = 2T(n/2) + O(n) => T(n) = Θ(n log n). Space = O(n) auxiliary.
• 3 EXAM DIAGRAMS: (1) Architecture Block Diagram, (2) State Transition Diagram, (3) Execution Timeline.`,
    modelUsed: 'academic-content-synthesizer',
  };
}

/**
 * Uses generateSmartGroundedQuiz from groundedAcademicEngine.ts
 */

/**
 * Generates grounded practice quizzes using Gemini with multi-model fallback,
 * backed by the smart grounded quiz synthesizer.
 */
async function generateAiQuiz(
  noteTitle: string,
  subject: string,
  rawText: string,
  difficulty: 'EASY' | 'MEDIUM' | 'HARD',
  questionCount: number
): Promise<Question[]> {
  const prompt = `You are a university examination creator.
Based on the following lecture notes on "${noteTitle}" (${subject}), generate exactly ${questionCount} multiple-choice questions at difficulty "${difficulty}".

CRITICAL REQUIREMENTS:
- Every question MUST be unique and test different concepts from the notes.
- Every question MUST have 4 distinct, plausible answer choices (NEVER repeat identical options across questions).
- Randomly vary the correct answer index across 0, 1, 2, and 3 (do NOT make option A the answer for all questions).
- Ground every question and explanation exclusively in the provided lecture notes.

OUTPUT SCHEMA (Raw JSON array only):
[
  {
    "questionNumber": 1,
    "questionText": "Question text here",
    "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "correctOptionIndex": 0,
    "explanation": "Why this option is correct based on the lecture notes.",
    "topicTag": "Topic Name"
  }
]
Do NOT use markdown code fences. Pure JSON only.`;

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const isRealApiKey = apiKey.length > 15 && apiKey !== 'MY_GEMINI_API_KEY' && !apiKey.includes('YOUR_');

  if (isRealApiKey) {
    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-flash-latest', 'gemini-3.8-flash'];
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [{ text: `${prompt}\nSession Nonce: ${Date.now()}_${Math.random()}\nGenerate completely FRESH, unique questions.\n\nLECTURE NOTES CONTENT:\n${rawText.slice(0, 20000)}` }],
            },
          ],
          config: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        });

        const text = response.text || '';
        const parsed = JSON.parse(cleanJsonMarkdown(text));
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((q: any, idx: number) => ({
            id: `q_${Date.now()}_${idx + 1}`,
            questionNumber: q.questionNumber || idx + 1,
            questionText: q.questionText || `Question ${idx + 1}`,
            options: (Array.isArray(q.options) && q.options.length === 4
              ? q.options
              : ['Option A', 'Option B', 'Option C', 'Option D']) as [string, string, string, string],
            correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : idx % 4,
            explanation: q.explanation || 'Accurate per academic lecture material.',
            topicTag: q.topicTag || subject || 'Core Engineering',
          }));
        }
      } catch (err) {
        console.warn(`[Preview AI] Quiz generation attempt on model ${modelName} failed:`, err);
      }
    }
  }

  // Engage smart grounded generator (guarantees diverse, note-faithful questions with varied answers)
  return generateSmartGroundedQuiz(noteTitle, subject, rawText, difficulty, questionCount);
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

  const sampleText1 = `Distributed Systems and Consensus: The Paxos and Raft Protocols.
In asynchronous distributed networks prone to crash-recovery failures and message delays, achieving distributed consensus across a cluster of state machines is essential for data consistency.
FLP Impossibility Theorem (Fischer, Lynch, Paterson 1985) proves that no completely asynchronous consensus protocol can guarantee both safety and liveness in the presence of even a single unannounced fail-stop process failure.
Consequently, practical consensus algorithms like Leslie Lamport's Paxos and Ongaro & Ousterhout's Raft guarantee safety under all asynchronous circumstances (no split-brain or divergent logs) and guarantee liveness only during periods of partial synchrony where a stable leader is elected.
Paxos decomposes the consensus round into two distinct phases: Phase 1 (Prepare / Promise) and Phase 2 (Accept / Accepted).
In Phase 1a, a proposer chooses a monotonically increasing proposal number n and broadcasts Prepare(n) to a majority quorum of acceptors.
In Phase 1b, each acceptor checks whether n > highest_promised_n. If true, it commits not to accept any future proposals less than n, and replies with Promise(n, highest_accepted_n, highest_accepted_val).
In Phase 2a, once the proposer receives promises from a strict majority quorum of acceptors (N/2 + 1), it selects the value associated with the highest proposal number among the returned responses, or its own proposed value if no value was previously accepted, and broadcasts Accept(n, val).
In Phase 2b, an acceptor accepts the proposal unless it has already promised to reject proposals with number less than n.
Raft achieves identical state machine replication guarantees while optimizing for human understandability by enforcing a strong leader invariant, structured log compaction via snapshotting, and randomized election timeouts (150ms-300ms) to minimize split votes.
Safety Invariants:
1. Election Safety: At most one leader can be elected in a given term.
2. Leader Append-Only: A leader never overwrites or truncates its own log entries.
3. Log Matching Property: If two logs contain an entry with the same index and term, they are identical in all entries up through that index.
4. Leader Completeness: If a log entry is committed in a given term, that entry will be present in the logs of the leaders for all higher-numbered terms.
5. State Machine Safety: If a server has applied a log entry at a given index to its state machine, no other server will ever apply a different log entry for the same index.
Time and space complexity:
Leader election requires O(N) message exchanges where N is the cluster size. Normal write replication requires O(N) network hops for a quorum write. Fault tolerance boundary: the system can sustain f node failures with a total cluster of 2f + 1 nodes.`;

  const sampleText2 = `Database Management Systems: B+ Tree Indexing and Query Optimization.
In relational databases, disk I/O is typically the dominant bottleneck in query processing. Memory access is measured in nanoseconds, whereas non-volatile storage access spans microseconds to milliseconds.
To minimize disk page access operations, production database storage engines (e.g., MySQL InnoDB, PostgreSQL btree) utilize balanced multi-way search trees, specifically B+ Trees.
A B+ Tree of order m satisfies the following structural invariants:
1. Every internal node (except the root) contains at least ceil(m/2) child pointers and at most m child pointers.
2. All data records (or clustered table row pointers) are stored exclusively in the leaf nodes at identical tree depth, ensuring uniform O(log_B N) search, insertion, and deletion complexity.
3. Leaf nodes are linked sequentially in a doubly-linked list, enabling high-performance sequential range scans without backtracking up the tree hierarchy.
4. The fanout factor B typically ranges between 100 and 1000 depending on key size and the database block page size (standard 8KB in PostgreSQL or 16KB in InnoDB).
As a result of high fanout B, a B+ Tree of height 3 or 4 can easily index hundreds of millions of records, requiring at most 3 to 4 disk page fetches per point query, with the root and upper levels resident in the buffer pool cache.
Clustered versus Secondary Indexes:
In a clustered index (primary key), the leaf node blocks contain the actual data rows. In secondary non-clustered indexes, the leaf nodes store the indexed key value paired with the corresponding clustered primary key or tuple identifier (TID), requiring an index scan followed by a table lookup unless query columns are satisfied by an index-only covering scan.
Concurrency control on B+ Trees is achieved using latch crabbing (or latch coupling): acquiring read/write locks on child nodes before releasing parent latches, and using write-ahead logging (WAL) with ARIES recovery algorithms to preserve ACID durability.`;

  const initialNote1: Note = {
    id: 'note-distributed-consensus',
    userId: 'usr_default',
    title: 'Distributed Systems & Paxos Consensus',
    subject: 'Distributed Systems',
    fileType: 'text',
    fileSizeBytes: sampleText1.length,
    rawText: sampleText1,
    wordCount: sampleText1.split(/\s+/).filter(Boolean).length,
    processingStatus: 'READY',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  };

  const initialNote2: Note = {
    id: 'note-bplus-tree-indexing',
    userId: 'usr_default',
    title: 'B+ Tree Indexing & Query Optimization',
    subject: 'Database Systems',
    fileType: 'text',
    fileSizeBytes: sampleText2.length,
    rawText: sampleText2,
    wordCount: sampleText2.split(/\s+/).filter(Boolean).length,
    processingStatus: 'READY',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  };

  const initialSummaryDetailed: Summary = {
    id: 'sum_seed_detailed_1',
    noteId: initialNote1.id,
    userId: 'usr_default',
    ...getOfflineRichSummary(initialNote1.title, initialNote1.subject, initialNote1.rawText, 'DETAILED'),
    mode: 'DETAILED',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  };

  const initialSummaryShort: Summary = {
    id: 'sum_seed_short_1',
    noteId: initialNote1.id,
    userId: 'usr_default',
    ...getOfflineRichSummary(initialNote1.title, initialNote1.subject, initialNote1.rawText, 'SHORT'),
    mode: 'SHORT',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  };

  let notes: Note[] = [initialNote1, initialNote2];
  let summaries: Summary[] = [initialSummaryDetailed, initialSummaryShort];
  let quizzes: Quiz[] = [];
  let attempts: QuizAttempt[] = [];

  return {
    name: 'preview-api-plugin',
    configureServer(server) {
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
            service: 'StudyMate Spring Boot 3 & Gemini AI Engine',
            geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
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

        // 10. Summaries: Generate (with True AI LLM Synthesis)
        if (url === '/api/summaries/generate' && method === 'POST') {
          const body = await readBody();
          const note = notes.find((n) => n.id === body.noteId) || notes[0];
          const mode: 'SHORT' | 'MEDIUM' | 'DETAILED' =
            body.mode === 'SHORT' || body.mode === 'DETAILED' ? body.mode : 'MEDIUM';

          const generated = await generateAiSummary(
            note?.title || 'Academic Topic',
            note?.subject || 'Engineering',
            note?.rawText || 'Lecture notes regarding algorithms and systems.',
            mode
          );

          const newSummary: Summary = {
            id: 'sum_' + Date.now(),
            noteId: body.noteId,
            userId: 'usr_default',
            ...generated,
            mode,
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

        // 12. Quizzes: Generate (with True AI MCQ Synthesis)
        if (url === '/api/quizzes/generate' && method === 'POST') {
          const body = await readBody();
          const note = notes.find((n) => n.id === body.noteId) || notes[0];
          const count = body.questionCount || 5;
          const difficulty = body.difficulty || 'MEDIUM';

          const questionsList = await generateAiQuiz(
            note?.title || 'Course Topic',
            note?.subject || 'Computer Science',
            note?.rawText || 'Comprehensive course notes.',
            difficulty,
            count
          );

          const newQuiz: Quiz = {
            id: 'quiz_' + Date.now(),
            noteId: body.noteId,
            userId: 'usr_default',
            title: `${note?.title || 'Course'} Practice Assessment`,
            difficulty,
            questionCount: questionsList.length,
            questions: questionsList,
            createdAt: new Date().toISOString(),
          };

          quizzes.unshift(newQuiz);
          return json(200, { quiz: newQuiz, id: newQuiz.id, questionCount: questionsList.length });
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
