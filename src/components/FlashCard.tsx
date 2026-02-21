'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Question } from '../types';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Check, X, BookOpen } from 'lucide-react';
import { BookmarkButton } from './BookmarkButton';
import { quizService } from '@/services/quizService';

interface FlashCardProps {
    question: Question;
    onResult: (gotIt: boolean) => void;
    onNext?: () => void;
}

export function FlashCard({ question, onResult, onNext }: FlashCardProps) {
    const [revealed, setRevealed] = useState(false);
    const [answered, setAnswered] = useState(false);

    useEffect(() => {
        setRevealed(false);
        setAnswered(false);
    }, [question.id]);

    const handleReveal = useCallback(() => {
        if (!revealed) setRevealed(true);
    }, [revealed]);

    const handleResult = useCallback((gotIt: boolean) => {
        if (answered) return;
        setAnswered(true);
        onResult(gotIt);
    }, [answered, onResult]);


    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            const key = e.key.toLowerCase();

            if (key === ' ' && !revealed) {
                e.preventDefault();
                handleReveal();
            } else if (revealed && !answered) {
                if (key === 'y') handleResult(true);
                else if (key === 'n') handleResult(false);
            } else if (answered && key === 'enter') {
                e.preventDefault();
                if (onNext) onNext();
                else window.location.reload();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [revealed, answered, handleReveal, handleResult, onNext]);

    return (
        <div className="max-w-3xl mx-auto w-full">
            <motion.div
                layout
                className="bg-card rounded-3xl p-8 shadow-xl border border-primary/10"
            >
                {/* Header Tags */}
                <div className="flex flex-wrap gap-2 mb-6 items-center">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">
                        {question.subject}
                    </span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full uppercase tracking-wider">
                        {question.cognitive_level}
                    </span>
                    <span className="px-3 py-1 bg-text/5 text-text/60 text-xs font-bold rounded-full uppercase tracking-wider">
                        Difficulty: {question.difficulty}/5
                    </span>
                    <BookmarkButton questionId={question.id} />
                </div>

                {/* Question Text */}
                <h2 className="text-2xl font-semibold text-text mb-8 leading-relaxed">
                    {question.question_text}
                </h2>

                {/* Show Answer Button */}
                {!revealed && (
                    <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={handleReveal}
                        className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                    >
                        <Eye className="w-5 h-5" /> Show Answer
                        <span className="text-white/50 text-sm ml-2">[Space]</span>
                    </motion.button>
                )}

                {/* Revealed Answer Section */}
                <AnimatePresence>
                    {revealed && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="border-t border-primary/10 pt-8"
                        >
                            {/* Answer */}
                            <div className="p-5 rounded-2xl bg-success/10 border border-success/20 mb-6">
                                <p className="text-xs font-black text-success/60 uppercase tracking-widest mb-2">Answer</p>
                                <p className="text-lg font-bold text-success">
                                    {question.correct_answer}
                                </p>
                            </div>

                            {/* Explanation */}
                            <div className="mb-8">
                                <h3 className="font-bold text-text mb-3 uppercase tracking-wider text-sm flex items-center gap-2">
                                    <BookOpen className="w-4 h-4" /> Explanation
                                </h3>
                                <p className="text-text/80 leading-relaxed">
                                    {question.explanation}
                                </p>
                            </div>

                            {/* Self-Assessment Buttons */}
                            {!answered ? (
                                <div className="space-y-3">
                                    <p className="text-xs font-black text-text/40 uppercase tracking-widest text-center mb-4">
                                        Did you know the answer?
                                    </p>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleResult(true)}
                                            className="flex-1 py-4 bg-success/10 text-success border-2 border-success/20 rounded-2xl font-bold text-lg hover:bg-success hover:text-white hover:border-success transition-all flex items-center justify-center gap-2"
                                        >
                                            <Check className="w-5 h-5" /> Got it
                                            <span className="opacity-50 text-sm ml-1">[Y]</span>
                                        </button>
                                        <button
                                            onClick={() => handleResult(false)}
                                            className="flex-1 py-4 bg-danger/10 text-danger border-2 border-danger/20 rounded-2xl font-bold text-lg hover:bg-danger hover:text-white hover:border-danger transition-all flex items-center justify-center gap-2"
                                        >
                                            <X className="w-5 h-5" /> Didn't get it
                                            <span className="opacity-50 text-sm ml-1">[N]</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={() => {
                                        if (onNext) onNext();
                                        else window.location.reload();
                                    }}
                                    className="w-full py-4 bg-text text-bg rounded-2xl font-bold text-lg flex items-center justify-center gap-2 group"
                                >
                                    Next Question
                                    <span className="text-bg/50 text-sm ml-1">[Enter]</span>
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

