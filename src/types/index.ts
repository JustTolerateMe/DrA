export type QuestionType = 'MCQ' | 'Case-MCQ' | 'Short Answer';
export type CognitiveLevel = 'Recall' | 'Conceptual' | 'Application' | 'Clinical';

export interface Question {
  id: string; // question_id from JSON
  subject: string;
  subtopic: string;
  cognitive_level: CognitiveLevel;
  difficulty: number; // 1-5
  type: QuestionType;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  explanation: string;
  created_at?: string;
}

export interface Attempt {
  id: string; // uuid
  question_id: string;
  selected_answer: string;
  is_correct: boolean;
  confidence_level: number; // 1-5
  time_taken_seconds: number;
  attempt_date: string;
}

export interface ReviewSchedule {
  question_id: string;
  correct_streak: number;
  next_review_date: string;
}

export interface DashboardStats {
  totalSolved: number;
  overallAccuracy: number;
  accuracyBySubject: Record<string, number>;
  accuracyByCognitiveLevel: Record<string, number>;
  accuracyByDifficulty: Record<number, number>;
  confidenceVsAccuracy: { confidence: number; accuracy: number }[];
  studyStreak: number;
  questionsDueToday: number;
}

export type ThemeName = 'sage-lavender' | 'sunset-scholar' | 'midnight-scholar' | 'soft-academia';

export interface Theme {
  name: ThemeName;
  label: string;
  colors: {
    bg: string;
    card: string;
    primary: string;
    accent: string;
    text: string;
    success: string;
    danger: string;
  };
}
