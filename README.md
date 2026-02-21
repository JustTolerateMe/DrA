# DrA — Medical Quiz & Performance Tracking

DrA is a private, production-ready medical quiz platform built for single-user performance tracking. It features spaced repetition, detailed analytics, and a hidden admin panel.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS
- **State/Logic**: Framer Motion (Animations), Recharts (Analytics)
- **Backend**: Supabase (PostgreSQL)

## Setup Instructions

### 1. Supabase Setup
1. Create a new project on [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Copy the contents of `supabase/schema.sql` and run it to create the necessary tables and indexes.

### 2. Environment Variables
Create a `.env.local` file in the root directory with the following:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ADMIN_SECRET=ILoveAnnie
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

## Admin Panel
Access the hidden admin panel at: `/dra-admin-secret`
- **Password**: `ILoveAnnie` (configurable in `.env.local`)
- **Features**: Upload JSON questions, view stats, manage database.

## Question JSON Format
Upload questions using the following schema (see `example-questions.json` for a real example):
```json
{
  "questions": [
    {
      "question_id": "Q1",
      "subject": "Physiology",
      "subtopic": "Renal",
      "cognitive_level": "Application",
      "difficulty": 3,
      "type": "MCQ",
      "question": "Question text...",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "A",
      "explanation": "..."
    }
  ]
}
```

## Spaced Repetition Logic
DrA uses a custom algorithm to schedule reviews:
- **Incorrect**: Next review in 1 day.
- **Correct (Streak 1)**: Next review in 3 days.
- **Correct (Streak 2)**: Next review in 7 days.
- **Correct (Streak 3+)**: Next review in 15 days.
