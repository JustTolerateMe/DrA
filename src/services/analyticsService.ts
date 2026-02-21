import { supabase } from '../lib/supabase';
import { DashboardStats } from '../types';

export const analyticsService = {
    async getDashboardStats(): Promise<DashboardStats> {
        // 1. Total Solved
        const { count: totalSolved, error: countError } = await supabase
            .from('attempts')
            .select('*', { count: 'exact', head: true });

        if (countError) throw countError;

        // 2. Accuracy Calculation
        const { data: attempts, error: attemptsError } = await supabase
            .from('attempts')
            .select('is_correct, confidence_level, question_id, attempt_date');

        if (attemptsError) throw attemptsError;

        const correctCount = attempts?.filter(a => a.is_correct).length || 0;
        const overallAccuracy = attempts && attempts.length > 0 ? (correctCount / attempts.length) * 100 : 0;

        // 3. Accuracy by Subject/Difficulty/CognitiveLevel
        // Need to join with questions or fetch questions for these attempts
        // For simplicity, we can fetch all questions or do a join
        const { data: questions, error: questionsError } = await supabase
            .from('questions')
            .select('id, subject, cognitive_level, difficulty');

        if (questionsError) throw questionsError;

        const questionMap = new Map(questions?.map(q => [q.id, q]));

        const accuracyBySubject: Record<string, { correct: number; total: number }> = {};
        const accuracyByCognitiveLevel: Record<string, { correct: number; total: number }> = {};
        const accuracyByDifficulty: Record<number, { correct: number; total: number }> = {};
        const confidenceVsAccuracyBuckets: Record<number, { correct: number; total: number }> = {
            1: { correct: 0, total: 0 },
            2: { correct: 0, total: 0 },
            3: { correct: 0, total: 0 },
            4: { correct: 0, total: 0 },
            5: { correct: 0, total: 0 },
        };

        attempts?.forEach(a => {
            const q = questionMap.get(a.question_id);
            if (!q) return;

            // Subject
            if (!accuracyBySubject[q.subject]) accuracyBySubject[q.subject] = { correct: 0, total: 0 };
            accuracyBySubject[q.subject].total++;
            if (a.is_correct) accuracyBySubject[q.subject].correct++;

            // Cognitive Level
            if (!accuracyByCognitiveLevel[q.cognitive_level]) accuracyByCognitiveLevel[q.cognitive_level] = { correct: 0, total: 0 };
            accuracyByCognitiveLevel[q.cognitive_level].total++;
            if (a.is_correct) accuracyByCognitiveLevel[q.cognitive_level].correct++;

            // Difficulty
            if (!accuracyByDifficulty[q.difficulty]) accuracyByDifficulty[q.difficulty] = { correct: 0, total: 0 };
            accuracyByDifficulty[q.difficulty].total++;
            if (a.is_correct) accuracyByDifficulty[q.difficulty].correct++;

            // Confidence
            confidenceVsAccuracyBuckets[a.confidence_level].total++;
            if (a.is_correct) confidenceVsAccuracyBuckets[a.confidence_level].correct++;
        });

        const formatAccuracy = (buckets: Record<string | number, { correct: number; total: number }>) => {
            const result: Record<string, number> = {};
            for (const key in buckets) {
                result[key] = (buckets[key].correct / buckets[key].total) * 100;
            }
            return result;
        };

        // 4. Study Streak
        // Basic streak calculation: consecutive days with at least one attempt
        const distinctDates = Array.from(new Set(attempts?.map(a => new Date(a.attempt_date).toDateString()) || []))
            .map(d => new Date(d))
            .sort((a, b) => b.getTime() - a.getTime());

        let studyStreak = 0;
        if (distinctDates.length > 0) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            let checkDate = new Date(distinctDates[0]);
            checkDate.setHours(0, 0, 0, 0);

            // If last attempt was not today or yesterday, streak is 0
            const diff = (today.getTime() - checkDate.getTime()) / (1000 * 3600 * 24);
            if (diff <= 1) {
                studyStreak = 1;
                for (let i = 1; i < distinctDates.length; i++) {
                    const nextDate = new Date(distinctDates[i]);
                    nextDate.setHours(0, 0, 0, 0);
                    const dayGap = (checkDate.getTime() - nextDate.getTime()) / (1000 * 3600 * 24);
                    if (dayGap === 1) {
                        studyStreak++;
                        checkDate = nextDate;
                    } else {
                        break;
                    }
                }
            }
        }

        // 5. Questions Due Today
        const todayStr = new Date().toISOString();
        const { count: questionsDueToday } = await supabase
            .from('review_schedule')
            .select('*', { count: 'exact', head: true })
            .lte('next_review_date', todayStr);

        return {
            totalSolved: totalSolved || 0,
            overallAccuracy,
            accuracyBySubject: formatAccuracy(accuracyBySubject),
            accuracyByCognitiveLevel: formatAccuracy(accuracyByCognitiveLevel),
            accuracyByDifficulty: formatAccuracy(accuracyByDifficulty),
            confidenceVsAccuracy: Object.entries(confidenceVsAccuracyBuckets).map(([conf, data]) => ({
                confidence: Number(conf),
                accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0,
            })),
            studyStreak,
            questionsDueToday: questionsDueToday || 0,
        };
    }
};
