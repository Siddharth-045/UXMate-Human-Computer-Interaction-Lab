import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import db from './server/db.ts';
import {
  hashPassword,
  verifyPassword,
  signToken,
  requireAuth,
  requireAdmin,
  verifyConfiguredAdminPasscode,
  type AuthenticatedRequest,
  type AuthenticatedUser,
} from './server/auth.ts';

const PORT = 3000;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

function isIntBetween(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max;
}

function getUsabilityClassification(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Improvement';
  return 'Poor';
}

function getSusAdjective(score: number): string {
  if (score >= 85) return 'Best Imaginable';
  if (score >= 73) return 'Excellent';
  if (score >= 52) return 'Good / OK';
  if (score >= 38) return 'Poor';
  return 'Awful';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // ==========================================
  // 1. AUTHENTICATION & ADMIN CLAIM ROUTES
  // ==========================================

  app.get('/api/admin/status', (_req, res) => {
    const adminRow = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number };
    const envPasscodeConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    res.json({
      hasAdmin: adminRow.count > 0,
      envPasscodeConfigured,
    });
  });

  app.post('/api/register', (req, res) => {
    const { name, email, password, role } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (cleanName.length < 2 || cleanName.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const pwdError = validatePasswordStrength(password);
    if (pwdError) {
      res.status(400).json({ error: pwdError });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const requestedRole = role === 'researcher' ? 'researcher' : 'participant';
    const passwordHash = hashPassword(password);

    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(cleanName, cleanEmail, passwordHash, requestedRole);

    const user = db
      .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
      .get(info.lastInsertRowid) as AuthenticatedUser;

    const token = signToken(user);
    res.status(201).json({ token, user });
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!isValidEmail(cleanEmail) || typeof password !== 'string' || password.length === 0) {
      res.status(400).json({ error: 'Valid email and password are required.' });
      return;
    }

    const row = db
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(cleanEmail) as (AuthenticatedUser & { password_hash: string }) | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user: AuthenticatedUser = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      created_at: row.created_at,
    };

    const token = signToken(user);
    res.json({ token, user });
  });

  app.post('/api/admin/claim', (req, res) => {
    const { name, email, password, passcode } = req.body ?? {};
    const envPasscodeConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());

    if (envPasscodeConfigured) {
      if (typeof passcode !== 'string' || !verifyConfiguredAdminPasscode(passcode)) {
        res.status(403).json({ error: 'Invalid administrator passcode.' });
        return;
      }
    } else {
      const adminRow = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number };
      if (adminRow.count > 0) {
        res.status(403).json({ error: 'An administrator account has already been claimed.' });
        return;
      }
    }

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({ error: 'Please provide a valid administrator email.' });
      return;
    }

    const existing = db
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(cleanEmail) as (AuthenticatedUser & { password_hash: string }) | undefined;

    if (existing) {
      if (typeof password !== 'string' || !verifyPassword(password, existing.password_hash)) {
        res.status(401).json({ error: 'Existing account password does not match.' });
        return;
      }
      db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(existing.id);
      const updated = db
        .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
        .get(existing.id) as AuthenticatedUser;
      const token = signToken(updated);
      res.json({ token, user: updated });
      return;
    }

    if (cleanName.length < 2 || cleanName.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    const pwdError = validatePasswordStrength(password);
    if (pwdError) {
      res.status(400).json({ error: pwdError });
      return;
    }

    const passwordHash = hashPassword(password);
    const info = db
      .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')")
      .run(cleanName, cleanEmail, passwordHash);

    const created = db
      .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
      .get(info.lastInsertRowid) as AuthenticatedUser;
    const token = signToken(created);
    res.status(201).json({ token, user: created });
  });

  app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.user!.id;
    const testCount = (db.prepare('SELECT COUNT(*) as c FROM usability_tests WHERE user_id = ?').get(userId) as { c: number }).c;
    const evalCount = (db.prepare('SELECT COUNT(*) as c FROM evaluations WHERE user_id = ?').get(userId) as { c: number }).c;
    const susCount = (db.prepare('SELECT COUNT(*) as c FROM sus_responses WHERE user_id = ?').get(userId) as { c: number }).c;
    const feedbackCount = (db.prepare('SELECT COUNT(*) as c FROM feedback WHERE user_id = ?').get(userId) as { c: number }).c;
    const auditCount = (db.prepare('SELECT COUNT(*) as c FROM accessibility_audits WHERE user_id = ?').get(userId) as { c: number }).c;

    res.json({
      user: req.user,
      stats: {
        testCount,
        evalCount,
        susCount,
        feedbackCount,
        auditCount,
      },
    });
  });

  app.patch('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const { name } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (cleanName.length < 2 || cleanName.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }

    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(cleanName, req.user!.id);
    const updated = db
      .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
      .get(req.user!.id) as AuthenticatedUser;
    res.json({ user: updated });
  });

  // ==========================================
  // 2. USABILITY TESTS ROUTES
  // ==========================================

  app.post('/api/tests', requireAuth, (req: AuthenticatedRequest, res) => {
    const { test_name, task_status, completion_time, error_count, difficulty_rating, notes, session_type } = req.body ?? {};

    const cleanName = typeof test_name === 'string' ? test_name.trim() : '';
    if (cleanName.length < 2 || cleanName.length > 120) {
      res.status(400).json({ error: 'Valid test_name is required (2–120 chars).' });
      return;
    }
    if (!['completed', 'partial', 'abandoned'].includes(task_status)) {
      res.status(400).json({ error: 'task_status must be completed, partial, or abandoned.' });
      return;
    }
    if (typeof completion_time !== 'number' || Number.isNaN(completion_time) || completion_time < 0 || completion_time > 36000) {
      res.status(400).json({ error: 'completion_time must be a valid non-negative number of seconds.' });
      return;
    }
    if (!isIntBetween(error_count, 0, 500)) {
      res.status(400).json({ error: 'error_count must be an integer between 0 and 500.' });
      return;
    }
    if (!isIntBetween(difficulty_rating, 1, 5)) {
      res.status(400).json({ error: 'difficulty_rating must be an integer between 1 and 5.' });
      return;
    }

    const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 1000) : '';
    const cleanSessionType = session_type === 'evaluate_uxmate' ? 'evaluate_uxmate' : 'lab';

    const info = db
      .prepare(
        `INSERT INTO usability_tests (user_id, test_name, task_status, completion_time, error_count, difficulty_rating, notes, session_type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        cleanName,
        task_status,
        Math.round(completion_time * 100) / 100,
        error_count,
        difficulty_rating,
        cleanNotes,
        cleanSessionType
      );

    const created = db.prepare('SELECT * FROM usability_tests WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  });

  app.get('/api/tests', requireAuth, (req: AuthenticatedRequest, res) => {
    const scopeAll = req.query.scope === 'all' && req.user!.role === 'admin';
    const rows = scopeAll
      ? db
          .prepare(
            `SELECT t.*, u.name as user_name, u.email as user_email
             FROM usability_tests t
             JOIN users u ON t.user_id = u.id
             ORDER BY t.created_at DESC, t.id DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT t.*, u.name as user_name
             FROM usability_tests t
             JOIN users u ON t.user_id = u.id
             WHERE t.user_id = ?
             ORDER BY t.created_at DESC, t.id DESC`
          )
          .all(req.user!.id);

    res.json(rows);
  });

  app.get('/api/tests/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid test ID.' });
      return;
    }

    const row = db
      .prepare(
        `SELECT t.*, u.name as user_name
         FROM usability_tests t
         JOIN users u ON t.user_id = u.id
         WHERE t.id = ?`
      )
      .get(id) as { user_id: number } | undefined;

    if (!row) {
      res.status(404).json({ error: 'Usability test record not found.' });
      return;
    }
    if (row.user_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Not authorized to view this test record.' });
      return;
    }

    res.json(row);
  });

  // ==========================================
  // 3. USABILITY EVALUATION SYSTEM ROUTES
  // ==========================================

  app.post('/api/evaluations', requireAuth, (req: AuthenticatedRequest, res) => {
    const {
      target_name,
      learnability,
      efficiency,
      memorability,
      error_prevention,
      satisfaction,
      navigation,
      consistency,
      accessibility,
      feedback,
    } = req.body ?? {};

    const fields = [
      learnability,
      efficiency,
      memorability,
      error_prevention,
      satisfaction,
      navigation,
      consistency,
      accessibility,
    ];

    if (fields.some((v) => !isIntBetween(v, 1, 5))) {
      res.status(400).json({ error: 'All 8 evaluation categories must be integers between 1 and 5.' });
      return;
    }

    const cleanTarget =
      typeof target_name === 'string' && target_name.trim().length > 0
        ? target_name.trim().slice(0, 120)
        : 'Sample Interface';
    const cleanFeedback = typeof feedback === 'string' ? feedback.trim().slice(0, 2000) : '';

    const sum = (fields as number[]).reduce((acc, v) => acc + v, 0);
    const overallScore = Math.round((sum / 40) * 100 * 10) / 10;

    const info = db
      .prepare(
        `INSERT INTO evaluations
         (user_id, target_name, learnability, efficiency, memorability, error_prevention, satisfaction, navigation, consistency, accessibility, overall_score, feedback)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        cleanTarget,
        learnability,
        efficiency,
        memorability,
        error_prevention,
        satisfaction,
        navigation,
        consistency,
        accessibility,
        overallScore,
        cleanFeedback
      );

    const created = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({
      evaluation: created,
      classification: getUsabilityClassification(overallScore),
    });
  });

  app.get('/api/evaluations', requireAuth, (req: AuthenticatedRequest, res) => {
    const scopeAll = req.query.scope === 'all' && req.user!.role === 'admin';
    const rows = scopeAll
      ? db
          .prepare(
            `SELECT e.*, u.name as user_name, u.email as user_email
             FROM evaluations e
             JOIN users u ON e.user_id = u.id
             ORDER BY e.created_at DESC, e.id DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT e.*, u.name as user_name
             FROM evaluations e
             JOIN users u ON e.user_id = u.id
             WHERE e.user_id = ?
             ORDER BY e.created_at DESC, e.id DESC`
          )
          .all(req.user!.id);

    res.json(rows);
  });

  app.get('/api/evaluations/summary', requireAuth, (req: AuthenticatedRequest, res) => {
    const scopeAll = req.query.scope === 'all' && req.user!.role === 'admin';
    const whereClause = scopeAll ? '' : 'WHERE user_id = ?';
    const params = scopeAll ? [] : [req.user!.id];

    const summary = db
      .prepare(
        `SELECT
           COUNT(*) as count,
           ROUND(AVG(overall_score), 1) as avg_overall,
           ROUND(AVG(learnability), 2) as avg_learnability,
           ROUND(AVG(efficiency), 2) as avg_efficiency,
           ROUND(AVG(memorability), 2) as avg_memorability,
           ROUND(AVG(error_prevention), 2) as avg_error_prevention,
           ROUND(AVG(satisfaction), 2) as avg_satisfaction,
           ROUND(AVG(navigation), 2) as avg_navigation,
           ROUND(AVG(consistency), 2) as avg_consistency,
           ROUND(AVG(accessibility), 2) as avg_accessibility
         FROM evaluations ${whereClause}`
      )
      .get(...params);

    res.json(summary);
  });

  // ==========================================
  // 4. SYSTEM USABILITY SCALE (SUS) ROUTES
  // ==========================================

  app.post('/api/sus', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body ?? {};
    const questions = [body.q1, body.q2, body.q3, body.q4, body.q5, body.q6, body.q7, body.q8, body.q9, body.q10];

    if (questions.some((q) => !isIntBetween(q, 1, 5))) {
      res.status(400).json({ error: 'All 10 SUS questions (q1–q10) must be integers between 1 and 5.' });
      return;
    }

    const cleanTarget =
      typeof body.target_name === 'string' && body.target_name.trim().length > 0
        ? body.target_name.trim().slice(0, 120)
        : 'UXMate Platform';

    // Standard Brooke (1996) SUS scoring:
    // Odd items (index 0,2,4,6,8 => Q1,Q3,Q5,Q7,Q9): score - 1
    // Even items (index 1,3,5,7,9 => Q2,Q4,Q6,Q8,Q10): 5 - score
    const adjusted = (questions as number[]).map((score, idx) => (idx % 2 === 0 ? score - 1 : 5 - score));
    const sumAdjusted = adjusted.reduce((a, b) => a + b, 0);
    const susScore = Math.round(sumAdjusted * 2.5 * 10) / 10;

    const info = db
      .prepare(
        `INSERT INTO sus_responses (user_id, target_name, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, sus_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(req.user!.id, cleanTarget, ...questions, susScore);

    const created = db.prepare('SELECT * FROM sus_responses WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({
      response: created,
      adjustedScores: adjusted,
      interpretation: getSusAdjective(susScore),
    });
  });

  app.get('/api/sus/results', requireAuth, (req: AuthenticatedRequest, res) => {
    const scopeAll = req.query.scope === 'all' && req.user!.role === 'admin';
    const rows = scopeAll
      ? db
          .prepare(
            `SELECT s.*, u.name as user_name, u.email as user_email
             FROM sus_responses s
             JOIN users u ON s.user_id = u.id
             ORDER BY s.created_at DESC, s.id DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT s.*, u.name as user_name
             FROM sus_responses s
             JOIN users u ON s.user_id = u.id
             WHERE s.user_id = ?
             ORDER BY s.created_at DESC, s.id DESC`
          )
          .all(req.user!.id);

    res.json(rows);
  });

  // ==========================================
  // 5. ACCESSIBILITY AUDIT ROUTES
  // ==========================================

  app.post('/api/accessibility', requireAuth, (req: AuthenticatedRequest, res) => {
    const { target_name, passed_count, failed_count, score, details } = req.body ?? {};
    const cleanTarget =
      typeof target_name === 'string' && target_name.trim().length > 0
        ? target_name.trim().slice(0, 120)
        : 'Current Page';

    if (!isIntBetween(passed_count, 0, 100) || !isIntBetween(failed_count, 0, 100)) {
      res.status(400).json({ error: 'Valid passed_count and failed_count are required.' });
      return;
    }
    if (typeof score !== 'number' || Number.isNaN(score) || score < 0 || score > 100) {
      res.status(400).json({ error: 'Valid score (0–100) is required.' });
      return;
    }

    const detailsJson = JSON.stringify(Array.isArray(details) ? details.slice(0, 20) : []);
    const info = db
      .prepare(
        `INSERT INTO accessibility_audits (user_id, target_name, passed_count, failed_count, score, details_json)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(req.user!.id, cleanTarget, passed_count, failed_count, Math.round(score * 10) / 10, detailsJson);

    const created = db.prepare('SELECT * FROM accessibility_audits WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  });

  app.get('/api/accessibility', requireAuth, (req: AuthenticatedRequest, res) => {
    const scopeAll = req.query.scope === 'all' && req.user!.role === 'admin';
    const rows = scopeAll
      ? db
          .prepare(
            `SELECT a.*, u.name as user_name
             FROM accessibility_audits a
             JOIN users u ON a.user_id = u.id
             ORDER BY a.created_at DESC, a.id DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT a.*, u.name as user_name
             FROM accessibility_audits a
             JOIN users u ON a.user_id = u.id
             WHERE a.user_id = ?
             ORDER BY a.created_at DESC, a.id DESC`
          )
          .all(req.user!.id);

    res.json(rows);
  });

  // ==========================================
  // 6. FEEDBACK MANAGEMENT ROUTES
  // ==========================================

  app.post('/api/feedback', requireAuth, (req: AuthenticatedRequest, res) => {
    const { rating, category, message } = req.body ?? {};
    if (!isIntBetween(rating, 1, 5)) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
      return;
    }
    const cleanCategory = typeof category === 'string' ? category.trim().slice(0, 60) : '';
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 2000) : '';

    if (cleanCategory.length < 2) {
      res.status(400).json({ error: 'Category is required.' });
      return;
    }
    if (cleanMessage.length < 5) {
      res.status(400).json({ error: 'Feedback message must be at least 5 characters.' });
      return;
    }

    const info = db
      .prepare('INSERT INTO feedback (user_id, rating, category, message) VALUES (?, ?, ?, ?)')
      .run(req.user!.id, rating, cleanCategory, cleanMessage);

    const created = db
      .prepare(
        `SELECT f.*, u.name as user_name
         FROM feedback f
         JOIN users u ON f.user_id = u.id
         WHERE f.id = ?`
      )
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  });

  app.get('/api/feedback', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows =
      req.user!.role === 'admin' || req.user!.role === 'researcher'
        ? db
            .prepare(
              `SELECT f.*, u.name as user_name, u.email as user_email
               FROM feedback f
               JOIN users u ON f.user_id = u.id
               ORDER BY f.created_at DESC, f.id DESC`
            )
            .all()
        : db
            .prepare(
              `SELECT f.*, u.name as user_name
               FROM feedback f
               JOIN users u ON f.user_id = u.id
               WHERE f.user_id = ?
               ORDER BY f.created_at DESC, f.id DESC`
            )
            .all(req.user!.id);

    res.json(rows);
  });

  app.patch('/api/feedback/:id/status', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid feedback ID.' });
      return;
    }
    if (!['open', 'in_review', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Status must be open, in_review, or resolved.' });
      return;
    }

    const result = db.prepare('UPDATE feedback SET status = ? WHERE id = ?').run(status, id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Feedback entry not found.' });
      return;
    }
    const updated = db.prepare('SELECT * FROM feedback WHERE id = ?').get(id);
    res.json(updated);
  });

  app.delete('/api/feedback/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid feedback ID.' });
      return;
    }

    const result = db.prepare('DELETE FROM feedback WHERE id = ?').run(id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Feedback entry not found.' });
      return;
    }
    res.json({ deleted: true, id });
  });

  // ==========================================
  // 7. EVALUATE UXMATE (SELF-EVALUATION SESSIONS)
  // ==========================================

  app.post('/api/evaluate-uxmate', requireAuth, (req: AuthenticatedRequest, res) => {
    const { participant_label, tasks_completed, total_time_sec, total_errors, sus_score, feedback_id } = req.body ?? {};
    const cleanLabel =
      typeof participant_label === 'string' && participant_label.trim().length > 0
        ? participant_label.trim().slice(0, 80)
        : req.user!.name;

    if (!isIntBetween(tasks_completed, 0, 20) || !isIntBetween(total_errors, 0, 500)) {
      res.status(400).json({ error: 'Valid task and error counts are required.' });
      return;
    }
    if (typeof total_time_sec !== 'number' || Number.isNaN(total_time_sec) || total_time_sec < 0) {
      res.status(400).json({ error: 'Valid total_time_sec is required.' });
      return;
    }
    if (typeof sus_score !== 'number' || Number.isNaN(sus_score) || sus_score < 0 || sus_score > 100) {
      res.status(400).json({ error: 'Valid sus_score (0–100) is required.' });
      return;
    }

    const info = db
      .prepare(
        `INSERT INTO uxmate_self_eval_sessions (user_id, participant_label, tasks_completed, total_time_sec, total_errors, sus_score, feedback_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        cleanLabel,
        tasks_completed,
        Math.round(total_time_sec * 100) / 100,
        total_errors,
        Math.round(sus_score * 10) / 10,
        typeof feedback_id === 'number' ? feedback_id : null
      );

    const created = db.prepare('SELECT * FROM uxmate_self_eval_sessions WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  });

  app.get('/api/evaluate-uxmate', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows =
      req.user!.role === 'admin' || req.user!.role === 'researcher'
        ? db
            .prepare(
              `SELECT s.*, u.name as user_name
               FROM uxmate_self_eval_sessions s
               JOIN users u ON s.user_id = u.id
               ORDER BY s.created_at DESC, s.id DESC`
            )
            .all()
        : db
            .prepare(
              `SELECT s.*, u.name as user_name
               FROM uxmate_self_eval_sessions s
               JOIN users u ON s.user_id = u.id
               WHERE s.user_id = ?
               ORDER BY s.created_at DESC, s.id DESC`
            )
            .all(req.user!.id);

    res.json(rows);
  });

  // ==========================================
  // 8. ANALYTICS & REPORTS ROUTES (REAL SQLITE DATA)
  // ==========================================

  app.get('/api/analytics/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
    const isAdminOrResearcher = req.user!.role === 'admin' || req.user!.role === 'researcher';
    const userFilter = isAdminOrResearcher ? '' : 'WHERE user_id = ?';
    const params = isAdminOrResearcher ? [] : [req.user!.id];

    const totalTests = (db.prepare(`SELECT COUNT(*) as c FROM usability_tests ${userFilter}`).get(...params) as { c: number }).c;
    const completedEvaluations = (db.prepare(`SELECT COUNT(*) as c FROM evaluations ${userFilter}`).get(...params) as { c: number }).c;

    const evalStats = db
      .prepare(
        `SELECT
           ROUND(AVG(overall_score), 1) as avg_usability,
           ROUND(AVG(satisfaction), 2) as avg_satisfaction,
           ROUND(AVG(learnability), 2) as avg_learnability,
           ROUND(AVG(efficiency), 2) as avg_efficiency,
           ROUND(AVG(memorability), 2) as avg_memorability,
           ROUND(AVG(error_prevention), 2) as avg_error_prevention,
           ROUND(AVG(navigation), 2) as avg_navigation,
           ROUND(AVG(consistency), 2) as avg_consistency,
           ROUND(AVG(accessibility), 2) as avg_accessibility
         FROM evaluations ${userFilter}`
      )
      .get(...params) as Record<string, number | null>;

    const susStats = db
      .prepare(`SELECT COUNT(*) as count, ROUND(AVG(sus_score), 1) as avg_sus FROM sus_responses ${userFilter}`)
      .get(...params) as { count: number; avg_sus: number | null };

    const auditStats = db
      .prepare(`SELECT COUNT(*) as count, ROUND(AVG(score), 1) as avg_accessibility FROM accessibility_audits ${userFilter}`)
      .get(...params) as { count: number; avg_accessibility: number | null };

    const satisfactionDist = db
      .prepare(
        `SELECT rating, COUNT(*) as count
         FROM feedback ${userFilter}
         GROUP BY rating
         ORDER BY rating ASC`
      )
      .all(...params) as Array<{ rating: number; count: number }>;

    const weeklyActivity = db
      .prepare(
        `SELECT substr(created_at, 1, 10) as day, COUNT(*) as tests
         FROM usability_tests ${userFilter}
         GROUP BY substr(created_at, 1, 10)
         ORDER BY day ASC
         LIMIT 14`
      )
      .all(...params) as Array<{ day: string; tests: number }>;

    const accessibilityHistory = db
      .prepare(
        `SELECT target_name, passed_count, failed_count, score, substr(created_at, 1, 10) as day
         FROM accessibility_audits ${userFilter}
         ORDER BY created_at DESC, id DESC
         LIMIT 6`
      )
      .all(...params);

    const recentTests = db
      .prepare(
        `SELECT 'Usability Test' as type, test_name as title, task_status as detail, created_at
         FROM usability_tests ${userFilter}
         ORDER BY created_at DESC, id DESC LIMIT 4`
      )
      .all(...params);

    const recentEvals = db
      .prepare(
        `SELECT 'Evaluation' as type, target_name as title, printf('%.1f%%', overall_score) as detail, created_at
         FROM evaluations ${userFilter}
         ORDER BY created_at DESC, id DESC LIMIT 4`
      )
      .all(...params);

    const recentSus = db
      .prepare(
        `SELECT 'SUS Survey' as type, target_name as title, printf('SUS %.1f', sus_score) as detail, created_at
         FROM sus_responses ${userFilter}
         ORDER BY created_at DESC, id DESC LIMIT 4`
      )
      .all(...params);

    const recentActivities = [...recentTests, ...recentEvals, ...recentSus]
      .sort((a: any, b: any) => (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 8);

    res.json({
      scope: isAdminOrResearcher ? 'lab' : 'personal',
      kpis: {
        totalTests,
        completedEvaluations,
        avgUsabilityScore: evalStats.avg_usability,
        avgAccessibilityScore: auditStats.avg_accessibility,
        avgSatisfactionScore: evalStats.avg_satisfaction,
        avgSusScore: susStats.avg_sus,
        susCount: susStats.count,
        auditCount: auditStats.count,
      },
      categoryAverages: [
        { category: 'Learnability', score: evalStats.avg_learnability ?? 0 },
        { category: 'Efficiency', score: evalStats.avg_efficiency ?? 0 },
        { category: 'Memorability', score: evalStats.avg_memorability ?? 0 },
        { category: 'Error Prev.', score: evalStats.avg_error_prevention ?? 0 },
        { category: 'Satisfaction', score: evalStats.avg_satisfaction ?? 0 },
        { category: 'Navigation', score: evalStats.avg_navigation ?? 0 },
        { category: 'Consistency', score: evalStats.avg_consistency ?? 0 },
        { category: 'Accessibility', score: evalStats.avg_accessibility ?? 0 },
      ],
      satisfactionDistribution: satisfactionDist,
      weeklyActivity,
      accessibilityHistory,
      recentActivities,
    });
  });

  app.get('/api/analytics/reports', requireAuth, (req: AuthenticatedRequest, res) => {
    const isAdminOrResearcher = req.user!.role === 'admin' || req.user!.role === 'researcher';
    const userFilter = isAdminOrResearcher ? '' : 'WHERE user_id = ?';
    const params = isAdminOrResearcher ? [] : [req.user!.id];

    const totalParticipants = isAdminOrResearcher
      ? (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c
      : 1;

    const completedTests = (
      db
        .prepare(
          `SELECT COUNT(*) as c FROM usability_tests ${
            userFilter ? `${userFilter} AND task_status = 'completed'` : "WHERE task_status = 'completed'"
          }`
        )
        .get(...params) as { c: number }
    ).c;

    const totalTests = (db.prepare(`SELECT COUNT(*) as c FROM usability_tests ${userFilter}`).get(...params) as { c: number }).c;

    const susRow = db
      .prepare(`SELECT COUNT(*) as count, ROUND(AVG(sus_score), 1) as avg_sus FROM sus_responses ${userFilter}`)
      .get(...params) as { count: number; avg_sus: number | null };

    const evalRow = db
      .prepare(
        `SELECT COUNT(*) as count,
                ROUND(AVG(overall_score), 1) as avg_overall,
                ROUND(AVG(learnability), 2) as learnability,
                ROUND(AVG(efficiency), 2) as efficiency,
                ROUND(AVG(memorability), 2) as memorability,
                ROUND(AVG(error_prevention), 2) as error_prevention,
                ROUND(AVG(satisfaction), 2) as satisfaction,
                ROUND(AVG(navigation), 2) as navigation,
                ROUND(AVG(consistency), 2) as consistency,
                ROUND(AVG(accessibility), 2) as accessibility
         FROM evaluations ${userFilter}`
      )
      .get(...params) as Record<string, number | null>;

    const auditRow = db
      .prepare(`SELECT COUNT(*) as count, ROUND(AVG(score), 1) as avg_score FROM accessibility_audits ${userFilter}`)
      .get(...params) as { count: number; avg_score: number | null };

    const feedbackRow = db
      .prepare(`SELECT COUNT(*) as count, ROUND(AVG(rating), 2) as avg_rating FROM feedback ${userFilter}`)
      .get(...params) as { count: number; avg_rating: number | null };

    const commonProblems = db
      .prepare(
        `SELECT category, COUNT(*) as count, ROUND(AVG(rating), 1) as avg_rating
         FROM feedback ${userFilter}
         GROUP BY category
         ORDER BY count DESC`
      )
      .all(...params);

    const testBreakdown = db
      .prepare(
        `SELECT test_name,
                COUNT(*) as runs,
                ROUND(AVG(completion_time), 2) as avg_time,
                ROUND(AVG(error_count), 2) as avg_errors,
                ROUND(AVG(difficulty_rating), 2) as avg_difficulty
         FROM usability_tests ${userFilter}
         GROUP BY test_name
         ORDER BY runs DESC`
      )
      .all(...params);

    const susTrend = db
      .prepare(
        `SELECT id, target_name, sus_score, substr(created_at, 1, 10) as day
         FROM sus_responses ${userFilter}
         ORDER BY id ASC
         LIMIT 20`
      )
      .all(...params);

    const satisfactionPie = db
      .prepare(
        `SELECT rating, COUNT(*) as count
         FROM feedback ${userFilter}
         GROUP BY rating
         ORDER BY rating ASC`
      )
      .all(...params);

    res.json({
      scope: isAdminOrResearcher ? 'lab' : 'personal',
      summary: {
        totalParticipants,
        totalTests,
        completedTests,
        avgSusScore: susRow.avg_sus,
        susCount: susRow.count ?? 0,
        overallUsabilityScore: evalRow.avg_overall,
        evaluationCount: evalRow.count ?? 0,
        avgAccessibilityScore: auditRow.avg_score,
        auditCount: auditRow.count ?? 0,
        avgUserSatisfaction: feedbackRow.avg_rating,
        feedbackCount: feedbackRow.count ?? 0,
      },
      categoryComparison: [
        { category: 'Learnability', score: evalRow.learnability ?? 0 },
        { category: 'Efficiency', score: evalRow.efficiency ?? 0 },
        { category: 'Memorability', score: evalRow.memorability ?? 0 },
        { category: 'Error Prevention', score: evalRow.error_prevention ?? 0 },
        { category: 'Satisfaction', score: evalRow.satisfaction ?? 0 },
        { category: 'Navigation', score: evalRow.navigation ?? 0 },
        { category: 'Visual Consistency', score: evalRow.consistency ?? 0 },
        { category: 'Accessibility', score: evalRow.accessibility ?? 0 },
      ],
      commonProblems,
      testBreakdown,
      susTrend,
      satisfactionPie,
    });
  });

  // ==========================================
  // 9. ADMIN PANEL ROUTES (RBAC PROTECTED)
  // ==========================================

  app.get('/api/admin/users', requireAuth, requireAdmin, (_req, res) => {
    const users = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.created_at,
                (SELECT COUNT(*) FROM usability_tests t WHERE t.user_id = u.id) as test_count,
                (SELECT COUNT(*) FROM evaluations e WHERE e.user_id = u.id) as eval_count,
                (SELECT COUNT(*) FROM sus_responses s WHERE s.user_id = u.id) as sus_count
         FROM users u
         ORDER BY u.created_at DESC, u.id DESC`
      )
      .all();

    res.json(users);
  });

  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    const usersCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    const testsCount = (db.prepare('SELECT COUNT(*) as c FROM usability_tests').get() as { c: number }).c;
    const evalsCount = (db.prepare('SELECT COUNT(*) as c FROM evaluations').get() as { c: number }).c;
    const susCount = (db.prepare('SELECT COUNT(*) as c FROM sus_responses').get() as { c: number }).c;
    const openFeedbackCount = (db.prepare("SELECT COUNT(*) as c FROM feedback WHERE status != 'resolved'").get() as { c: number }).c;
    const selfEvalCount = (db.prepare('SELECT COUNT(*) as c FROM uxmate_self_eval_sessions').get() as { c: number }).c;

    res.json({
      usersCount,
      testsCount,
      evalsCount,
      susCount,
      openFeedbackCount,
      selfEvalCount,
    });
  });

  // ==========================================
  // 10. VITE DEV MIDDLEWARE / PRODUCTION STATIC
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UXMate server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
