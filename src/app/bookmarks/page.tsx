'use client';

import React, { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';
import { QuestionCard } from '@/components/QuestionCard';
import { FlashCard } from '@/components/FlashCard';
import { Question } from '@/types';
import { Loader2, ArrowLeft, Bookmark, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecordAnswer } from '@/hooks/useRecordAnswer';

export default function BookmarksPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { recordAnswer, recordSelfAssessment } = useRecordAnswer();

    const fetchBookmarks = async () => {
        setLoading(true);
        try {
            const data = await quizService.getBookmarkedQuestions();
            setQuestions(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookmarks();
    }, []);

    const handleAnswer = async (selected: string, confidence: number, timeTaken: number) => {
        if (currentIndex === null) return;
        const question = questions[currentIndex];
        await recordAnswer(question, selected, confidence, timeTaken);
    };

    const handleSelfAssessment = async (gotIt: boolean) => {
        if (currentIndex === null) return;
        const question = questions[currentIndex];
        await recordSelfAssessment(question.id, gotIt);
    };

    const nextQuestion = () => {
        if (currentIndex !== null && currentIndex < questions.length - 1) {
            setCurrentIndex(prev => (prev ?? 0) + 1);
        } else {
            setCurrentIndex(null);
            fetchBookmarks();
        }
    };

    if (loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-primary">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="font-bold uppercase tracking-widest text-sm opacity-60">Loading Bookmarks...</p>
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

    // Practice mode - showing one question at a time
    if (currentIndex !== null && questions.length > 0) {
        const question = questions[currentIndex];
        return (
            <div className="p-10 min-h-screen bg-bg/50">
                <div className="max-w-4xl mx-auto">
                    <header className="mb-8 flex justify-between items-center">
                        <button
                            onClick={() => { setCurrentIndex(null); fetchBookmarks(); }}
                            className="inline-flex items-center gap-2 text-text/40 hover:text-primary font-bold transition-colors group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to List
                        </button>
                        <div className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-black">
                            {currentIndex + 1} / {questions.length}
                        </div>
                    </header>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={question.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            {question.type === 'Short Answer' ? (
                                <FlashCard
                                    question={question}
                                    onResult={handleSelfAssessment}
                                    onNext={nextQuestion}
                                />
                            ) : (
                                <QuestionCard
                                    question={question}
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

    // List view
    return (
        <div className="p-10 min-h-screen bg-bg/50">
            <div className="max-w-5xl mx-auto">
                <header className="mb-8 flex justify-between items-end">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-text/40 hover:text-primary font-bold transition-colors group mb-4"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                        </Link>
                        <h1 className="text-4xl font-black text-text flex items-center gap-4">
                            <Bookmark className="w-10 h-10 text-primary fill-primary" /> Bookmarked Questions
                        </h1>
                        <p className="text-text/60 font-medium mt-2">{questions.length} question{questions.length !== 1 ? 's' : ''} saved for review</p>
                    </div>
                    {questions.length > 0 && (
                        <button
                            onClick={() => setCurrentIndex(0)}
                            className="px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 hover:scale-105 transition-all"
                        >
                            <BookOpen className="w-4 h-4" /> Practice All
                        </button>
                    )}
                </header>

                {questions.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                            <Bookmark className="w-10 h-10 text-primary" />
                        </div>
                        <h2 className="text-2xl font-black text-text mb-4">No Bookmarks Yet</h2>
                        <p className="text-text/60 mb-8 max-w-md mx-auto">
                            Bookmark questions during practice or review sessions to build your personal collection.
                        </p>
                        <Link href="/practice" className="px-6 py-3 bg-primary text-white rounded-xl font-bold">
                            Start Practicing
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {questions.map((q, idx) => (
                            <motion.button
                                key={q.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => setCurrentIndex(idx)}
                                className="bg-card p-6 rounded-2xl border border-primary/10 text-left hover:shadow-lg hover:border-primary/20 transition-all group"
                            >
                                <div className="flex flex-wrap gap-2 mb-3">
                                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">
                                        {q.subject}
                                    </span>
                                    <span className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-bold rounded-full uppercase tracking-wider">
                                        {q.type}
                                    </span>
                                    <span className="px-2 py-0.5 bg-text/5 text-text/60 text-xs font-bold rounded-full uppercase tracking-wider">
                                        Difficulty: {q.difficulty}/5
                                    </span>
                                </div>
                                <p className="text-text font-medium line-clamp-2 group-hover:text-primary transition-colors">
                                    {q.question_text}
                                </p>
                            </motion.button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
