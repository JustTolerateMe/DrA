'use client';

import React, { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';
import { QuestionCard } from '@/components/QuestionCard';
import { Question } from '@/types';
import { Loader2, ArrowLeft, Layers } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useRecordAnswer } from '@/hooks/useRecordAnswer';

export default function PracticePage() {
    const [question, setQuestion] = useState<Question | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { recordAnswer } = useRecordAnswer();

    const fetchRandomQuestion = async () => {
        setLoading(true);
        try {
            const questions = await quizService.getQuestions({ type: ['MCQ', 'Case-MCQ'], limit: 50 });
            if (questions.length === 0) {
                setError("No MCQ questions found. Please upload some in the admin panel.");
                return;
            }
            const randomQ = questions[Math.floor(Math.random() * questions.length)];
            setQuestion(randomQ);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRandomQuestion();
    }, []);

    const handleAnswer = async (selected: string, confidence: number, timeTaken: number) => {
        if (!question) return;
        await recordAnswer(question, selected, confidence, timeTaken);
    };

    if (loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center gap-4 text-primary">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="font-bold uppercase tracking-widest text-sm opacity-60">Preparing Question...</p>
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
                <div className="flex justify-between items-center mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-text/40 hover:text-primary font-bold transition-colors group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                    </Link>
                    <Link
                        href="/practice/short-answer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-xl font-bold text-sm hover:bg-accent/20 transition-colors"
                    >
                        <Layers className="w-4 h-4" /> Switch to Flashcards
                    </Link>
                </div>

                {question && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <QuestionCard
                            key={question.id}
                            question={question}
                            onAnswer={handleAnswer}
                            onNext={fetchRandomQuestion}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
}
