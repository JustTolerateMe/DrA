'use client';

import React, { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';
import { QuestionCard } from '@/components/QuestionCard';
import { FlashCard } from '@/components/FlashCard';
import { Question } from '@/types';
import { Loader2, ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecordAnswer } from '@/hooks/useRecordAnswer';

export default function ReviewPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { recordAnswer, recordSelfAssessment } = useRecordAnswer();

    const fetchReviewQuestions = async () => {
        setLoading(true);
        try {
            const data = await quizService.getReviewQuestions();
            setQuestions(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviewQuestions();
    }, []);

    const handleAnswer = async (selected: string, confidence: number, timeTaken: number) => {
        const question = questions[currentIndex];
        await recordAnswer(question, selected, confidence, timeTaken);
    };

    const handleSelfAssessment = async (gotIt: boolean) => {
        const question = questions[currentIndex];
        await recordSelfAssessment(question.id, gotIt);
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setCurrentIndex(questions.length); // Signal completion
        }
    };

    if (loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-primary">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="font-bold uppercase tracking-widest text-sm opacity-60">Loading Review Session...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-20 text-center">
                <h1 className="text-2xl font-bold text-danger mb-4">Error</h1>
                <p className="text-text/60 mb-8">{error}</p>
                <Link href="/" className="px-6 py-3 bg-primary text-white rounded-xl font-bold">Return Home</Link>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="p-20 text-center max-w-2xl mx-auto">
                <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-8">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                </div>
                <h1 className="text-3xl font-black text-text mb-4">All Caught Up!</h1>
                <p className="text-text/60 mb-12 text-lg font-medium">You have no questions due for review right now. Great job keeping your clinical knowledge fresh.</p>
                <Link href="/" className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 transition-all hover:scale-105 inline-block">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (currentIndex >= questions.length) {
        return (
            <div className="p-20 text-center max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                        <Calendar className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-3xl font-black text-text mb-4">Review Complete</h1>
                    <p className="text-text/60 mb-12 text-lg font-medium">You've completed all {questions.length} scheduled reviews for today.</p>
                    <Link href="/" className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 transition-all hover:scale-105 inline-block">
                        Finish Session
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="p-10 min-h-screen bg-bg/50">
            <div className="max-w-4xl mx-auto">
                <header className="mb-12 flex justify-between items-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-text/40 hover:text-primary font-bold transition-colors group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
                    </Link>
                    <div className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-black">
                        {currentIndex + 1} / {questions.length} Due
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={questions[currentIndex].id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        {questions[currentIndex].type === 'Short Answer' ? (
                            <FlashCard
                                question={questions[currentIndex]}
                                onResult={handleSelfAssessment}
                                onNext={nextQuestion}
                            />
                        ) : (
                            <QuestionCard
                                question={questions[currentIndex]}
                                onAnswer={handleAnswer}
                                onNext={nextQuestion}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
