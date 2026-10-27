import pg from 'pg';

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  (process.env.PGHOST
    ? `postgresql://${process.env.PGUSER || 'postgres'}:${encodeURIComponent(process.env.PGPASSWORD || '')}@${process.env.PGHOST}:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'studymatedb'}`
    : undefined);

let pool: pg.Pool | null = null;
let isConnected = false;

if (connectionString) {
  try {
    pool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === 'production' && !connectionString.includes('localhost') ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  } catch (err) {
    console.error('Failed to initialize PostgreSQL pool:', err);
    pool = null;
  }
}

export function isPostgresActive(): boolean {
  return isConnected && pool !== null;
}

export async function initPostgres(): Promise<boolean> {
  if (!pool) {
    console.log('[Database] No DATABASE_URL provided. Operating with persistent JSON store.');
    return false;
  }

  try {
    const client = await pool.connect();
    console.log('[Database] Connected to PostgreSQL successfully!');
    isConnected = true;

    // Create tables if they do not exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(100) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'USER',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS notes (
        id VARCHAR(100) PRIMARY KEY,
        user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        file_name VARCHAR(255),
        file_type VARCHAR(20) NOT NULL,
        file_size_bytes INTEGER DEFAULT 0,
        raw_text TEXT NOT NULL,
        word_count INTEGER DEFAULT 0,
        processing_status VARCHAR(50) NOT NULL DEFAULT 'READY',
        status_message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS summaries (
        id VARCHAR(100) PRIMARY KEY,
        note_id VARCHAR(100) NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
        user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        mode VARCHAR(20) NOT NULL,
        executive_summary TEXT NOT NULL,
        key_concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
        important_definitions JSONB NOT NULL DEFAULT '[]'::jsonb,
        formulas_and_terms JSONB NOT NULL DEFAULT '[]'::jsonb,
        exam_takeaways JSONB NOT NULL DEFAULT '[]'::jsonb,
        quick_revision TEXT NOT NULL,
        limitations_note TEXT,
        model_used VARCHAR(50) NOT NULL DEFAULT 'gemini-3.8-flash',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS quizzes (
        id VARCHAR(100) PRIMARY KEY,
        note_id VARCHAR(100) NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
        user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        difficulty VARCHAR(20) NOT NULL,
        question_count INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS questions (
        id VARCHAR(100) PRIMARY KEY,
        quiz_id VARCHAR(100) NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
        question_number INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        options JSONB NOT NULL,
        correct_option_index INTEGER NOT NULL,
        explanation TEXT NOT NULL,
        topic_tag VARCHAR(100) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id VARCHAR(100) PRIMARY KEY,
        quiz_id VARCHAR(100) NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
        user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        quiz_title VARCHAR(255),
        subject VARCHAR(100),
        difficulty VARCHAR(50),
        total_questions INTEGER NOT NULL,
        correct_answers INTEGER NOT NULL,
        score_percentage NUMERIC(5,2) NOT NULL,
        time_spent_seconds INTEGER NOT NULL,
        completed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS quiz_attempt_answers (
        id VARCHAR(100) PRIMARY KEY,
        attempt_id VARCHAR(100) NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
        question_id VARCHAR(100) NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
        selected_option_index INTEGER NOT NULL,
        is_correct BOOLEAN NOT NULL,
        question_text TEXT,
        options JSONB,
        correct_option_index INTEGER,
        explanation TEXT,
        topic_tag VARCHAR(100)
      );
    `);

    client.release();
    return true;
  } catch (err) {
    console.error('[Database] PostgreSQL connection failed, falling back to persistent JSON store:', err);
    isConnected = false;
    return false;
  }
}

export async function pgQuery(text: string, params?: any[]) {
  if (!pool || !isConnected) {
    throw new Error('PostgreSQL is not connected');
  }
  return pool.query(text, params);
}
