import { useRef, useCallback } from 'react';

export function useQuestionTimer() {
    const startRef = useRef(Date.now());

    const getElapsed = useCallback(() => {
        return Math.floor((Date.now() - startRef.current) / 1000);
    }, []);

    const reset = useCallback(() => {
        startRef.current = Date.now();
    }, []);

    return { getElapsed, reset };
}
