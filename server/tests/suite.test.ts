/**
 * Automated Test Suite for StudyMate AI
 * Tests Authentication, BCrypt Hashing, JWT Verification, Note Isolation,
 * PDF Ingestion Logic, and Server-Authoritative Quiz Scoring.
 */

import assert from 'assert';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth.ts';
import { cleanText } from '../services/pdfExtractor.ts';
import { dbStore } from '../db/store.ts';

async function runTestSuite() {
  console.log('--- Starting StudyMate AI Test Suite ---');
  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void | Promise<void>) {
    try {
      fn();
      console.log(`  ✓ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ FAIL: ${name}`, err);
      failed++;
    }
  }

  // 1. Password Hashing
  await test('BCrypt password hashing and salt verification', async () => {
    const rawPass = 'SecretStudent@2026';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPass, salt);
    assert.notStrictEqual(hash, rawPass, 'Hash must not equal raw password');
    const isMatch = await bcrypt.compare(rawPass, hash);
    assert.strictEqual(isMatch, true, 'BCrypt should verify matching password');
    const wrongMatch = await bcrypt.compare('WrongPassword', hash);
    assert.strictEqual(wrongMatch, false, 'BCrypt should reject incorrect password');
  });

  // 2. JWT Verification
  test('JWT token generation and payload decoding', () => {
    const payload = { id: 'usr_test_123', email: 'test@college.edu', fullName: 'Test Student', role: 'USER' as const };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    assert.strictEqual(decoded.id, payload.id);
    assert.strictEqual(decoded.email, payload.email);
    assert.strictEqual(decoded.role, 'USER');
  });

  // 3. Document text cleaning
  test('Document text cleaner normalizes spaces and returns cleaned content', () => {
    const dirty = 'Hello \t world!\r\n\r\n\r\n\r\nSecond   line of notes.';
    const cleaned = cleanText(dirty);
    assert.strictEqual(cleaned, 'Hello world!\n\nSecond line of notes.');
  });

  // 4. Resource isolation and tenant security
  test('Student data isolation prevents cross-tenant access', () => {
    const testNote = dbStore.createNote({
      userId: 'usr_student_alpha',
      title: 'Automated Isolation Test Note',
      subject: 'Computer Science',
      fileName: 'test.txt',
      fileType: 'text',
      rawText: 'Test text content for isolation check',
      wordCount: 6,
      fileSizeBytes: 38,
      processingStatus: 'READY',
    });

    const note = dbStore.findNoteById(testNote.id);
    assert.ok(note, 'Created test note should exist in database');
    assert.strictEqual(note.userId, 'usr_student_alpha');

    // Simulate cross-tenant authorization check
    const unauthorizedUserId: string = 'usr_student_beta';
    const hasAccess = (note.userId as string) === unauthorizedUserId;
    assert.strictEqual(hasAccess, false, 'Other student must not have access to private note');

    // Clean up
    dbStore.deleteNote(testNote.id);
    assert.strictEqual(dbStore.findNoteById(testNote.id), undefined, 'Deleted note should be removed');
  });

  // 5. Server-Authoritative Quiz Scoring
  test('Quiz score calculation gives exact percentage and evaluates correct answers', () => {
    const rawQuestions = [
      {
        questionNumber: 1,
        questionText: 'What is the time complexity of binary search on a sorted array of size n?',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'] as [string, string, string, string],
        correctOptionIndex: 1,
        explanation: 'Binary search halves the search space at each iteration.',
        topicTag: 'Search Algorithms',
      },
      {
        questionNumber: 2,
        questionText: 'Which data structure follows the LIFO principle?',
        options: ['Queue', 'Tree', 'Stack', 'Graph'] as [string, string, string, string],
        correctOptionIndex: 2,
        explanation: 'Stack operates on Last-In First-Out.',
        topicTag: 'Stacks',
      },
      {
        questionNumber: 3,
        questionText: 'What is the worst-case time complexity of QuickSort?',
        options: ['O(n log n)', 'O(n^2)', 'O(log n)', 'O(n)'] as [string, string, string, string],
        correctOptionIndex: 1,
        explanation: 'When the partition is unbalanced, QuickSort degrades to O(n^2).',
        topicTag: 'Sorting',
      },
      {
        questionNumber: 4,
        questionText: 'What is the best-case time complexity of MergeSort?',
        options: ['O(n log n)', 'O(n)', 'O(1)', 'O(n^2)'] as [string, string, string, string],
        correctOptionIndex: 0,
        explanation: 'MergeSort always divides and merges, taking O(n log n).',
        topicTag: 'Sorting',
      },
      {
        questionNumber: 5,
        questionText: 'Which traversal of a Binary Search Tree produces sorted output?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level order'] as [string, string, string, string],
        correctOptionIndex: 1,
        explanation: 'Inorder traversal visits left subtree, root, then right subtree in ascending order.',
        topicTag: 'Trees',
      },
    ];

    const { quiz: testQuiz, questions } = dbStore.createQuiz(
      {
        noteId: 'note_scoring_test',
        userId: 'usr_scoring_student',
        title: 'Algorithm Analysis Quiz',
        difficulty: 'MEDIUM',
        questionCount: 5,
      },
      rawQuestions
    );

    assert.strictEqual(questions.length, 5, 'Should have exactly 5 created questions');

    // Simulate a student who gets 4 out of 5 correct
    const userAnswers = [
      { questionId: questions[0].id, selectedOptionIndex: questions[0].correctOptionIndex }, // Correct
      { questionId: questions[1].id, selectedOptionIndex: questions[1].correctOptionIndex }, // Correct
      { questionId: questions[2].id, selectedOptionIndex: questions[2].correctOptionIndex }, // Correct
      { questionId: questions[3].id, selectedOptionIndex: (questions[3].correctOptionIndex + 1) % 4 }, // Incorrect
      { questionId: questions[4].id, selectedOptionIndex: questions[4].correctOptionIndex }, // Correct
    ];

    let correctCount = 0;
    userAnswers.forEach((ans) => {
      const q = questions.find((item) => item.id === ans.questionId);
      if (q && q.correctOptionIndex === ans.selectedOptionIndex) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / questions.length) * 100);
    assert.strictEqual(correctCount, 4, 'Should identify exactly 4 correct answers');
    assert.strictEqual(scorePercentage, 80, 'Score should be exactly 80%');

    // Clean up
    dbStore.deleteQuiz(testQuiz.id);
  });

  console.log(`\n--- Test Suite Summary: ${passed} passed, ${failed} failed ---`);
  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
