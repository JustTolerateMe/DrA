'use client';

import { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';

export function useBookmark(questionId: string) {
    const [isBookmarked, setIsBookmarked] = useState(false);

    useEffect(() => {
        quizService.isBookmarked(questionId).then(setIsBookmarked).catch(() => { });
    }, [questionId]);

    const toggleBookmark = async () => {
        try {
            const result = await quizService.toggleBookmark(questionId);
            setIsBookmarked(result);
        } catch (err) {
            console.error('Failed to toggle bookmark:', err);
        }
    };

    return { isBookmarked, toggleBookmark };
}
