'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Question, QuestionType } from '../types';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, HelpCircle, ArrowRight } from 'lucide-react';
import { BookmarkButton } from './BookmarkButton';
import { useQuestionTimer } from '@/hooks/useQuestionTimer';
import { quizService } from '@/services/quizService';

interface QuestionCardProps {
    question: Question;
    onAnswer: (selected: string, confidence: number, timeTaken: number) => void;
    onNext?: () => void;
    showFeedback?: boolean;
}

export function QuestionCard({ question, onAnswer, onNext, showFeedback = true }: QuestionCardProps) {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [confidence, setConfidence] = useState<number>(3);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { getElapsed, reset } = useQuestionTimer();

    useEffect(() => {
        setSelectedOption(null);
        setConfidence(3);
        setIsSubmitted(false);
        reset();
    }, [question.id, reset]);

    const handleSubmit = useCallback(() => {
        if (selectedOption === null) return;
        setIsSubmitted(true);
        onAnswer(selectedOption, confidence, getElapsed());
    }, [selectedOption, confidence, getElapsed, onAnswer]);

    const handleNext = useCallback(() => {
        if (onNext) onNext();
        else window.location.reload();
    }, [onNext]);


    const isCorrect = selectedOption === question.correct_answer;

    // Keyboard shortcuts
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            const key = e.key.toLowerCase();

            if (!isSubmitted && question.options) {
                // A-D or 1-4 to select option
                const letterIndex = key.charCodeAt(0) - 97; // a=0, b=1, c=2, d=3
                const numberIndex = parseInt(key) - 1; // 1=0, 2=1, 3=2, 4=3
                const idx = letterIndex >= 0 && letterIndex < question.options.length
                    ? letterIndex
                    : numberIndex >= 0 && numberIndex < question.options.length
                        ? numberIndex
                        : -1;

                if (idx >= 0) {
                    setSelectedOption(String.fromCharCode(65 + idx));
                    return;
                }

                // Enter to submit
                if (key === 'enter' && selectedOption !== null) {
                    e.preventDefault();
                    handleSubmit();
                    return;
                }
            }

            // Enter to go next when submitted
            if (isSubmitted && key === 'enter') {
                e.preventDefault();
                handleNext();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isSubmitted, selectedOption, question.options, handleSubmit, handleNext]);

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

                {/* Options */}
                {question.options && (
                    <div className="grid gap-3 mb-8">
                        {question.options.map((option, idx) => {
                            const label = String.fromCharCode(65 + idx); // A, B, C, D
                            const isSelected = selectedOption === label;
                            const isCorrectOption = label === question.correct_answer;

                            let optionStyles = "border-2 border-primary/10 hover:border-primary/30 bg-primary/5";
                            if (isSelected) optionStyles = "border-primary bg-primary/10 shadow-md";
                            if (isSubmitted && showFeedback) {
                                if (isCorrectOption) optionStyles = "border-success bg-success/10 text-success";
                                else if (isSelected) optionStyles = "border-danger bg-danger/10 text-danger";
                                else optionStyles = "border-primary/5 opacity-50";
                            }

                            return (
                                <button
                                    key={label}
                                    disabled={isSubmitted}
                                    onClick={() => setSelectedOption(label)}
                                    className={cn(
                                        "flex items-center gap-4 p-4 rounded-2xl text-left transition-all group",
                                        optionStyles
                                    )}
                                >
                                    <span className={cn(
                                        "w-8 h-8 flex items-center justify-center rounded-lg font-bold transition-colors",
                                        isSelected ? "bg-primary text-white" : "bg-primary/20 text-primary"
                                    )}>
                                        {label}
                                    </span>
                                    <span className="flex-1 font-medium">{option}</span>
                                    {isSubmitted && showFeedback && isCorrectOption && <Check className="w-5 h-5 text-success" />}
                                    {isSubmitted && showFeedback && isSelected && !isCorrectOption && <X className="w-5 h-5 text-danger" />}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Confidence Selector */}
                {!isSubmitted && (
                    <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <p className="text-sm font-bold text-text/60 mb-4 uppercase tracking-widest flex items-center gap-2">
                            <HelpCircle className="w-4 h-4" /> Confidence Level
                        </p>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((lvl) => (
                                <button
                                    key={lvl}
                                    onClick={() => setConfidence(lvl)}
                                    className={cn(
                                        "flex-1 py-1.5 rounded-full text-sm font-bold transition-all border",
                                        confidence === lvl
                                            ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105"
                                            : "bg-primary/5 text-primary border-transparent hover:bg-primary/10"
                                    )}
                                >
                                    {lvl}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-between mt-2 px-1">
                            <span className="text-[10px] text-text/40 font-bold uppercase">Guessing</span>
                            <span className="text-[10px] text-text/40 font-bold uppercase">Certain</span>
                        </div>
                    </div>
                )}

                {/* Submit Button */}
                {!isSubmitted ? (
                    <button
                        onClick={handleSubmit}
                        disabled={selectedOption === null}
                        className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                    >
                        Submit Answer
                        <span className="text-white/50 text-sm ml-1">[Enter]</span>
                    </button>
                ) : (
                    <AnimatePresence>
                        {showFeedback && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-8 border-t border-primary/10 pt-8"
                            >
                                <div className={cn(
                                    "p-4 rounded-2xl mb-6 flex items-center gap-3",
                                    isCorrect ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                                )}>
                                    {isCorrect ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
                                    <span className="font-bold text-lg">
                                        {isCorrect ? "Excellent! That's correct." : `Incorrect. The answer is ${question.correct_answer}.`}
                                    </span>
                                </div>

                                <h3 className="font-bold text-text mb-3 uppercase tracking-wider text-sm flex items-center gap-2">
                                    <BookOpen className="w-4 h-4" /> Explanation
                                </h3>
                                <p className="text-text/80 leading-relaxed mb-8">
                                    {question.explanation}
                                </p>

                                <button
                                    onClick={handleNext}
                                    className="w-full py-4 bg-text text-bg rounded-2xl font-bold text-lg flex items-center justify-center gap-2 group"
                                >
                                    Next Question <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    <span className="text-bg/50 text-sm ml-1">[Enter]</span>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </motion.div>
        </div>
    );
}

// Helper icon
function BookOpen(props: any) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24" height="24"
            viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            {...props}
        >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
    );
}
