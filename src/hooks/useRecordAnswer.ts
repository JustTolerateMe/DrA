'use client';

import { useCallback } from 'react';
import { quizService } from '@/services/quizService';
import { Question } from '@/types';

export function useRecordAnswer() {
    const recordAnswer = useCallback(async (question: Question, selected: string, confidence: number, timeTaken: number) => {
        try {
            await quizService.recordAttempt({
                question_id: question.id,
                selected_answer: selected,
                is_correct: selected === question.correct_answer,
                confidence_level: confidence,
                time_taken_seconds: timeTaken,
            });
        } catch (err) {
            console.error("Failed to record attempt:", err);
        }
    }, []);

    const recordSelfAssessment = useCallback(async (questionId: string, gotIt: boolean) => {
        try {
            await quizService.recordSelfAssessment(questionId, gotIt);
        } catch (err) {
            console.error("Failed to record self-assessment:", err);
        }
    }, []);

    return { recordAnswer, recordSelfAssessment };
}
