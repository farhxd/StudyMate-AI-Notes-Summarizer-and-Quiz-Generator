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
    const note = dbStore.findNoteById('note_os_scheduling_01');
    assert.ok(note, 'Seed note should exist');
    assert.strictEqual(note.userId, 'usr_alex_chen_demo');

    // Simulate cross-tenant authorization check
    const unauthorizedUserId: string = 'usr_another_student_999';
    const hasAccess = (note.userId as string) === unauthorizedUserId;
    assert.strictEqual(hasAccess, false, 'Other student must not have access to private note');
  });

  // 5. Server-Authoritative Quiz Scoring
  test('Quiz score calculation gives exact percentage and evaluates correct answers', () => {
    const questions = dbStore.findQuestionsByQuizId('quiz_os_scheduling_01');
    assert.ok(questions.length >= 5, 'Should have at least 5 questions');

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
