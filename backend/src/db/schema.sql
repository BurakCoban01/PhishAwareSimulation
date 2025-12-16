-- PhishAware Platform Database Schema
-- SQLite Database

-- Users/Participants Table (with email/password authentication)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT,
    consent_given INTEGER DEFAULT 0,
    consent_date TEXT,
    display_name TEXT,
    role TEXT DEFAULT 'participant',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Lesson Completions Table
CREATE TABLE IF NOT EXISTS lesson_completions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_token TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_token) REFERENCES users(token),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id),
    UNIQUE(user_token, lesson_id)
);

-- Telemetry Events Table
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_token TEXT NOT NULL,
    event_type TEXT NOT NULL,
    page_url TEXT,
    element_id TEXT,
    element_class TEXT,
    x_coordinate INTEGER,
    y_coordinate INTEGER,
    hover_duration_ms INTEGER,
    time_to_click_ms INTEGER,
    scenario_id TEXT,
    metadata TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_token) REFERENCES users(token)
);

-- Scenarios Table
CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium',
    icon TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Lessons Table
CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium',
    content TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    duration_minutes INTEGER DEFAULT 5,
    icon TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Quizzes Table
CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium',
    questions TEXT NOT NULL,
    passing_score INTEGER DEFAULT 70,
    icon TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Quiz Results Table
CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_token TEXT NOT NULL,
    quiz_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    answers TEXT,
    completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_token) REFERENCES users(token),
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
);

-- Scenario Completions Table
CREATE TABLE IF NOT EXISTS scenario_completions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_token TEXT NOT NULL,
    scenario_id TEXT NOT NULL,
    fell_for_phish INTEGER DEFAULT 0,
    time_spent_ms INTEGER,
    actions_taken TEXT,
    completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_token) REFERENCES users(token),
    FOREIGN KEY (scenario_id) REFERENCES scenarios(id)
);

-- Email Tracking Table
CREATE TABLE IF NOT EXISTS email_tracking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_token TEXT NOT NULL,
    email_template_id TEXT NOT NULL,
    sent_at TEXT,
    opened_at TEXT,
    clicked_at TEXT,
    FOREIGN KEY (user_token) REFERENCES users(token)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_user_token ON events(user_token);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_scenario ON events(scenario_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_user ON quiz_results(user_token);
CREATE INDEX IF NOT EXISTS idx_scenario_completions_user ON scenario_completions(user_token);
CREATE INDEX IF NOT EXISTS idx_lesson_completions_user ON lesson_completions(user_token);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_admin_email ON admin_users(email);
