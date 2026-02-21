import { supabase } from '../lib/supabase';
import { Question, Attempt, ReviewSchedule, QuestionType } from '../types';
import { calculateNextReviewDate } from './spacedRepetition';

export const quizService = {
    async getQuestions(filters?: { subject?: string; difficulty?: number; cognitive_level?: string; type?: QuestionType | QuestionType[]; limit?: number }) {
        let query = supabase.from('questions').select('*');

        if (filters?.subject) query = query.eq('subject', filters.subject);
        if (filters?.difficulty) query = query.eq('difficulty', filters.difficulty);
        if (filters?.cognitive_level) query = query.eq('cognitive_level', filters.cognitive_level);
        if (filters?.type) {
            if (Array.isArray(filters.type)) {
                query = query.in('type', filters.type);
            } else {
                query = query.eq('type', filters.type);
            }
        }
        if (filters?.limit) query = query.limit(filters.limit);

        const { data, error } = await query;
        if (error) throw error;
        return data as Question[];
    },

    async recordAttempt(attempt: Omit<Attempt, 'id' | 'attempt_date'>) {
        // 1. Save attempt
        const { data: attemptData, error: attemptError } = await supabase
            .from('attempts')
            .insert([attempt])
            .select()
            .single();

        if (attemptError) throw attemptError;

        // 2. Update spaced repetition
        const { data: scheduleData } = await supabase
            .from('review_schedule')
            .select('*')
            .eq('question_id', attempt.question_id)
            .single();

        const currentStreak = scheduleData?.correct_streak || 0;
        const { nextReviewDate, newStreak } = calculateNextReviewDate(attempt.is_correct, currentStreak);

        const { error: scheduleError } = await supabase
            .from('review_schedule')
            .upsert({
                question_id: attempt.question_id,
                correct_streak: newStreak,
                next_review_date: nextReviewDate.toISOString(),
            });

        if (scheduleError) throw scheduleError;

        return attemptData;
    },

    async recordSelfAssessment(questionId: string, gotIt: boolean) {
        return this.recordAttempt({
            question_id: questionId,
            selected_answer: gotIt ? 'self_correct' : 'self_incorrect',
            is_correct: gotIt,
            confidence_level: gotIt ? 5 : 1,
            time_taken_seconds: 0,
        });
    },

    async toggleBookmark(questionId: string): Promise<boolean> {
        const { data: existing } = await supabase
            .from('bookmarks')
            .select('question_id')
            .eq('question_id', questionId)
            .single();

        if (existing) {
            await supabase.from('bookmarks').delete().eq('question_id', questionId);
            return false;
        } else {
            await supabase.from('bookmarks').insert({ question_id: questionId });
            return true;
        }
    },

    async isBookmarked(questionId: string): Promise<boolean> {
        const { data } = await supabase
            .from('bookmarks')
            .select('question_id')
            .eq('question_id', questionId)
            .single();
        return !!data;
    },

    async getBookmarkedQuestions(): Promise<Question[]> {
        const { data: bookmarks, error: bookmarkError } = await supabase
            .from('bookmarks')
            .select('question_id')
            .order('created_at', { ascending: false });

        if (bookmarkError) throw bookmarkError;
        if (!bookmarks || bookmarks.length === 0) return [];

        const questionIds = bookmarks.map(b => b.question_id);
        const { data: questions, error: questionsError } = await supabase
            .from('questions')
            .select('*')
            .in('id', questionIds);

        if (questionsError) throw questionsError;
        return questions as Question[];
    },

    async getReviewDueCount() {
        const today = new Date().toISOString();
        const { count, error } = await supabase
            .from('review_schedule')
            .select('*', { count: 'exact', head: true })
            .lte('next_review_date', today);

        if (error) throw error;
        return count || 0;
    },

    async getReviewQuestions() {
        const today = new Date().toISOString();
        const { data: scheduleData, error: scheduleError } = await supabase
            .from('review_schedule')
            .select('question_id')
            .lte('next_review_date', today);

        if (scheduleError) throw scheduleError;
        if (!scheduleData || scheduleData.length === 0) return [];

        const questionIds = scheduleData.map(s => s.question_id);
        const { data: questions, error: questionsError } = await supabase
            .from('questions')
            .select('*')
            .in('id', questionIds);

        if (questionsError) throw questionsError;
        return questions as Question[];
    },

    async resetAllData() {
        // Clear attempts (use question_id TEXT column — id is UUID and rejects non-UUID strings)
        const { error: attemptError } = await supabase.from('attempts').delete().neq('question_id', 'temp');
        if (attemptError) throw attemptError;

        // Clear review schedule
        const { error: scheduleError } = await supabase.from('review_schedule').delete().neq('question_id', 'temp');
        if (scheduleError) throw scheduleError;

        // Clear bookmarks
        const { error: bookmarkError } = await supabase.from('bookmarks').delete().neq('question_id', 'temp');
        if (bookmarkError) throw bookmarkError;

        return true;
    }
};
