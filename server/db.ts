import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'uxmate.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'participant' CHECK(role IN ('participant', 'researcher', 'admin')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS usability_tests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    test_name TEXT NOT NULL,
    task_status TEXT NOT NULL CHECK(task_status IN ('completed', 'partial', 'abandoned')),
    completion_time REAL NOT NULL,
    error_count INTEGER NOT NULL DEFAULT 0,
    difficulty_rating INTEGER NOT NULL CHECK(difficulty_rating BETWEEN 1 AND 5),
    notes TEXT NOT NULL DEFAULT '',
    session_type TEXT NOT NULL DEFAULT 'lab' CHECK(session_type IN ('lab', 'evaluate_uxmate')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS evaluations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    target_name TEXT NOT NULL DEFAULT 'Sample Interface',
    learnability INTEGER NOT NULL CHECK(learnability BETWEEN 1 AND 5),
    efficiency INTEGER NOT NULL CHECK(efficiency BETWEEN 1 AND 5),
    memorability INTEGER NOT NULL CHECK(memorability BETWEEN 1 AND 5),
    error_prevention INTEGER NOT NULL CHECK(error_prevention BETWEEN 1 AND 5),
    satisfaction INTEGER NOT NULL CHECK(satisfaction BETWEEN 1 AND 5),
    navigation INTEGER NOT NULL CHECK(navigation BETWEEN 1 AND 5),
    consistency INTEGER NOT NULL CHECK(consistency BETWEEN 1 AND 5),
    accessibility INTEGER NOT NULL CHECK(accessibility BETWEEN 1 AND 5),
    overall_score REAL NOT NULL,
    feedback TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sus_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    target_name TEXT NOT NULL DEFAULT 'UXMate Platform',
    q1 INTEGER NOT NULL CHECK(q1 BETWEEN 1 AND 5),
    q2 INTEGER NOT NULL CHECK(q2 BETWEEN 1 AND 5),
    q3 INTEGER NOT NULL CHECK(q3 BETWEEN 1 AND 5),
    q4 INTEGER NOT NULL CHECK(q4 BETWEEN 1 AND 5),
    q5 INTEGER NOT NULL CHECK(q5 BETWEEN 1 AND 5),
    q6 INTEGER NOT NULL CHECK(q6 BETWEEN 1 AND 5),
    q7 INTEGER NOT NULL CHECK(q7 BETWEEN 1 AND 5),
    q8 INTEGER NOT NULL CHECK(q8 BETWEEN 1 AND 5),
    q9 INTEGER NOT NULL CHECK(q9 BETWEEN 1 AND 5),
    q10 INTEGER NOT NULL CHECK(q10 BETWEEN 1 AND 5),
    sus_score REAL NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    category TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_review', 'resolved')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS accessibility_audits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    target_name TEXT NOT NULL,
    passed_count INTEGER NOT NULL,
    failed_count INTEGER NOT NULL,
    score REAL NOT NULL,
    details_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS uxmate_self_eval_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    participant_label TEXT NOT NULL,
    tasks_completed INTEGER NOT NULL,
    total_time_sec REAL NOT NULL,
    total_errors INTEGER NOT NULL,
    sus_score REAL NOT NULL,
    feedback_id INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(feedback_id) REFERENCES feedback(id) ON DELETE SET NULL
  );
`);

export default db;
