'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Question } from '@/types';
import { QuizLayout } from '@/components/QuizLayout';
import { QuestionCard } from '@/components/QuestionCard';
import { quizService } from '@/services/quizService';
import {
    Play,
    Settings2,
    Clock,
    ChevronRight,
    Trophy,
    Target,
    RotateCcw,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useFetchSubjects } from '@/hooks/useFetchSubjects';
import { useRecordAnswer } from '@/hooks/useRecordAnswer';

type ExamState = 'SETUP' | 'ACTIVE' | 'SUMMARY';

export default function ExamPage() {
    const [state, setState] = useState<ExamState>('SETUP');
    const [config, setConfig] = useState({
        subject: 'All',
        difficulty: 'Any',
        count: 10,
    });
    const subjects = useFetchSubjects();
    const { recordAnswer } = useRecordAnswer();
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, { selected: string, confidence: number, is_correct: boolean }>>({});
    const [timer, setTimer] = useState(0);


    useEffect(() => {
        let interval: any;
        if (state === 'ACTIVE') {
            interval = setInterval(() => setTimer(t => t + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [state]);

    const startExam = async () => {
        let query = supabase.from('questions').select('*').in('type', ['MCQ', 'Case-MCQ']);
        if (config.subject !== 'All') query = query.eq('subject', config.subject);
        if (config.difficulty !== 'Any') query = query.eq('difficulty', parseInt(config.difficulty));

        const { data } = await query.limit(config.count);
        if (data && data.length > 0) {
            setQuestions(data.sort(() => Math.random() - 0.5));
            setState('ACTIVE');
            setCurrentIndex(0);
            setAnswers({});
            setTimer(0);
        }
    };

    const handleAnswer = async (selected: string, confidence: number, timeTaken: number) => {
        const question = questions[currentIndex];
        const isCorrect = selected === question.correct_answer;

        setAnswers(prev => ({
            ...prev,
            [question.id]: { selected, confidence, is_correct: isCorrect }
        }));

        await recordAnswer(question, selected, confidence, timeTaken);

        if (currentIndex < questions.length - 1) {
            setTimeout(() => setCurrentIndex(i => i + 1), 500);
        } else {
            setTimeout(() => setState('SUMMARY'), 1000);
        }
    };

    if (state === 'SETUP') {
        return (
            <div className="p-10 max-w-4xl mx-auto">
                <header className="mb-12">
                    <h1 className="text-4xl font-black text-text mb-2 flex items-center gap-4">
                        <Settings2 className="w-10 h-10 text-primary" /> Exam Configuration
                    </h1>
                    <p className="text-text/60 font-medium italic">Simulate real testing conditions to sharpen your clinical edge.</p>
                </header>

                <div className="bg-card p-10 rounded-[40px] shadow-2xl border border-primary/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* Subject Selection */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-text/40 uppercase tracking-widest ml-1">Subject Area</label>
                            <select
                                value={config.subject}
                                onChange={(e) => setConfig(prev => ({ ...prev, subject: e.target.value }))}
                                className="w-full p-5 bg-primary/5 rounded-2xl border-2 border-primary/10 font-bold focus:border-primary transition-all outline-none text-text"
                            >
                                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        {/* Difficulty */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-text/40 uppercase tracking-widest ml-1">Complexity</label>
                            <select
                                value={config.difficulty}
                                onChange={(e) => setConfig(prev => ({ ...prev, difficulty: e.target.value }))}
                                className="w-full p-5 bg-primary/5 rounded-2xl border-2 border-primary/10 font-bold focus:border-primary transition-all outline-none text-text"
                            >
                                {['Any', '1', '2', '3', '4', '5'].map(d => <option key={d} value={d}>Level {d}</option>)}
                            </select>
                        </div>

                        {/* Question Count */}
                        <div className="space-y-4 md:col-span-2">
                            <label className="text-xs font-black text-text/40 uppercase tracking-widest ml-1 flex justify-between">
                                <span>Total Questions</span>
                                <span className="text-primary">{config.count}</span>
                            </label>
                            <input
                                type="range" min="5" max="50" step="5"
                                value={config.count}
                                onChange={(e) => setConfig(prev => ({ ...prev, count: parseInt(e.target.value) }))}
                                className="w-full h-2 bg-primary/10 rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                        </div>
                    </div>

                    <button
                        onClick={startExam}
                        className="w-full mt-12 py-5 bg-primary text-white rounded-3xl font-black text-xl shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                    >
                        <Play className="w-6 h-6 fill-current" /> Begin Exam Session
                    </button>
                </div>

                <div className="mt-12 p-8 bg-accent/5 rounded-[40px] border border-accent/10 flex gap-6 items-center">
                    <div className="p-4 bg-accent/10 rounded-2xl">
                        <Clock className="w-8 h-8 text-accent" />
                    </div>
                    <div>
                        <h3 className="font-bold text-text uppercase tracking-wider">Timed Environment</h3>
                        <p className="text-text/60 text-sm font-medium">Exam mode tracks your speed per question to help you build clinical efficiency.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (state === 'ACTIVE') {
        return (
            <QuizLayout
                title={`${config.subject} Session`}
                currentStep={currentIndex + 1}
                totalSteps={questions.length}
                timeRemaining={60 * questions.length - timer} // Example: 1 min per question
            >
                <div className="max-w-4xl mx-auto">
                    <QuestionCard
                        key={questions[currentIndex].id}
                        question={questions[currentIndex]}
                        onAnswer={handleAnswer}
                        showFeedback={false} // No feedback until end for Exam Mode
                    />
                </div>
            </QuizLayout>
        );
    }

    const correctCount = Object.values(answers).filter(a => a.is_correct).length;
    const examAccuracy = (correctCount / questions.length) * 100;

    return (
        <div className="p-10 max-w-5xl mx-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card p-12 rounded-[60px] shadow-2xl border border-primary/10 text-center relative overflow-hidden"
            >
                <div className="relative z-10">
                    <Trophy className="w-24 h-24 text-primary mx-auto mb-6" />
                    <h1 className="text-5xl font-black text-text mb-2">Session Complete</h1>
                    <p className="text-text/60 text-lg font-semibold mb-12 uppercase tracking-widest italic font-medium">Final Assessment Result</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        <div className="bg-primary/5 p-8 rounded-[40px] border border-primary/10">
                            <span className="text-xs font-black text-text/40 uppercase tracking-widest block mb-1">Accuracy</span>
                            <span className="text-4xl font-black text-primary">{Math.round(examAccuracy)}%</span>
                        </div>
                        <div className="bg-accent/5 p-8 rounded-[40px] border border-accent/10">
                            <span className="text-xs font-black text-text/40 uppercase tracking-widest block mb-1">Score</span>
                            <span className="text-4xl font-black text-accent">{correctCount}/{questions.length}</span>
                        </div>
                        <div className="bg-text/5 p-8 rounded-[40px] border border-text/10">
                            <span className="text-xs font-black text-text/40 uppercase tracking-widest block mb-1">Time</span>
                            <span className="text-4xl font-black text-text">{Math.floor(timer / 60)}m {timer % 60}s</span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => setState('SETUP')}
                            className="flex-1 py-5 bg-primary text-white rounded-3xl font-black text-xl shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
                        >
                            <RotateCcw className="w-6 h-6" /> Restart
                        </button>
                        <Link
                            href="/"
                            className="flex-1 py-5 bg-text text-bg rounded-3xl font-black text-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
                        >
                            Dashboard <ArrowRight className="w-6 h-6" />
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
