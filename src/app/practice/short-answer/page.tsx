'use client';

import React, { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';
import { FlashCard } from '@/components/FlashCard';
import { Question } from '@/types';
import { Loader2, ArrowLeft, Layers } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFetchSubjects } from '@/hooks/useFetchSubjects';
import { useRecordAnswer } from '@/hooks/useRecordAnswer';

export default function ShortAnswerPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [sessionCount, setSessionCount] = useState(0);
    const subjects = useFetchSubjects('Short Answer');
    const { recordSelfAssessment } = useRecordAnswer();
    const [selectedSubject, setSelectedSubject] = useState<string>('All');


    const fetchQuestions = async (subject?: string) => {
        setLoading(true);
        try {
            const filters: any = { type: 'Short Answer' as const, limit: 50 };
            if (subject && subject !== 'All') filters.subject = subject;
            const data = await quizService.getQuestions(filters);
            if (data.length === 0) {
                setError('No short answer questions found. Upload some in the admin panel.');
                return;
            }
            const shuffled = data.sort(() => Math.random() - 0.5);
            setQuestions(shuffled);
            setCurrentIndex(0);
            setSessionCount(0);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions(selectedSubject);
    }, [selectedSubject]);

    const handleResult = async (gotIt: boolean) => {
        const question = questions[currentIndex];
        await recordSelfAssessment(question.id, gotIt);
        setSessionCount(prev => prev + 1);
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // Reshuffle and restart
            setQuestions(prev => [...prev].sort(() => Math.random() - 0.5));
            setCurrentIndex(0);
        }
    };

    if (loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-primary">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="font-bold uppercase tracking-widest text-sm opacity-60">Loading Flashcards...</p>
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

    return (
        <div className="p-10 min-h-screen bg-bg/50">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8 flex justify-between items-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-text/40 hover:text-primary font-bold transition-colors group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                    </Link>
                    <div className="flex items-center gap-4">
                        {subjects.length > 2 && (
                            <select
                                value={selectedSubject}
                                onChange={(e) => setSelectedSubject(e.target.value)}
                                className="px-4 py-2 bg-card border border-primary/10 rounded-xl text-sm font-bold text-text outline-none focus:border-primary transition-colors"
                            >
                                {subjects.map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        )}
                        <div className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-black">
                            {sessionCount} reviewed
                        </div>
                    </div>
                </header>

                <div className="mb-6 flex items-center gap-3">
                    <Layers className="w-6 h-6 text-primary" />
                    <h1 className="text-2xl font-black text-text">Flashcards</h1>
                    <span className="text-text/40 text-sm font-medium">
                        {currentIndex + 1} of {questions.length}
                    </span>
                </div>

                {questions.length > 0 && (
                    <motion.div
                        key={questions[currentIndex].id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <FlashCard
                            question={questions[currentIndex]}
                            onResult={handleResult}
                            onNext={nextQuestion}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
}
