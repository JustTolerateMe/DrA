-- Create questions table
CREATE TABLE questions (
    id TEXT PRIMARY KEY,
    subject TEXT NOT NULL,
    subtopic TEXT NOT NULL,
    cognitive_level TEXT NOT NULL,
    difficulty INTEGER NOT NULL CHECK (difficulty >= 1 AND difficulty <= 5),
    type TEXT NOT NULL,
    question_text TEXT NOT NULL,
    options JSONB, -- null for Short Answer
    correct_answer TEXT NOT NULL,
    explanation TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create attempts table
CREATE TABLE attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id TEXT REFERENCES questions(id) ON DELETE CASCADE,
    selected_answer TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    confidence_level INTEGER NOT NULL CHECK (confidence_level >= 1 AND confidence_level <= 5),
    time_taken_seconds INTEGER NOT NULL,
    attempt_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create review_schedule table
CREATE TABLE review_schedule (
    question_id TEXT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
    correct_streak INTEGER DEFAULT 0 NOT NULL,
    next_review_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create bookmarks table
CREATE TABLE bookmarks (
    question_id TEXT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create index for performance
CREATE INDEX idx_questions_subject ON questions(subject);
CREATE INDEX idx_attempts_question_id ON attempts(question_id);
CREATE INDEX idx_review_schedule_next_date ON review_schedule(next_review_date);
