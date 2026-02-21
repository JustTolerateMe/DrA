'use client';

import React, { useState, useEffect } from 'react';
import { quizService } from '@/services/quizService';
import { Question, QuestionType } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap,
    Eye,
    EyeOff,
    Search,
    CheckCircle2,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useFetchSubjects } from '@/hooks/useFetchSubjects';

const PAGE_SIZE = 30;

export default function RapidReviewPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
    const subjects = useFetchSubjects();
    const [page, setPage] = useState(0);
    const [filters, setFilters] = useState({
        subject: 'All',
        difficulty: 'Any'
    });

    const fetchQuestions = async () => {
        setLoading(true);
        try {
            const f: { type: QuestionType[]; subject?: string; difficulty?: number } = {
                type: ['MCQ', 'Case-MCQ']
            };
            if (filters.subject !== 'All') f.subject = filters.subject;
            if (filters.difficulty !== 'Any') f.difficulty = parseInt(filters.difficulty);

            const data = await quizService.getQuestions(f);
            setQuestions(data);
            setPage(0);
            setRevealedIds(new Set());
        } catch (err) {
            console.error('Failed to fetch questions:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, [filters]);

    const totalPages = Math.ceil(questions.length / PAGE_SIZE);
    const pageQuestions = questions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
    const globalOffset = page * PAGE_SIZE;

    const toggleReveal = (id: string) => {
        setRevealedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const revealAll = () => {
        setRevealedIds(new Set(pageQuestions.map(q => q.id)));
    };

    const hideAll = () => {
        setRevealedIds(new Set());
    };

    const goToPage = (p: number) => {
        setPage(p);
        setRevealedIds(new Set());
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="p-10 max-w-5xl mx-auto">
            <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-4xl font-black text-text mb-2 flex items-center gap-4">
                        <Zap className="w-10 h-10 text-primary fill-primary/20" /> Rapid Review
                    </h1>
                    <p className="text-text/60 font-medium italic">Breeze through clinical facts. One page. Total focus.</p>
                    {!loading && questions.length > 0 && (
                        <p className="text-text/40 text-sm font-bold mt-1">
                            {questions.length} questions total — showing {globalOffset + 1}–{Math.min(globalOffset + PAGE_SIZE, questions.length)}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-4">
                    <select
                        value={filters.subject}
                        onChange={(e) => setFilters(prev => ({ ...prev, subject: e.target.value }))}
                        className="px-6 py-3 bg-card border-2 border-primary/10 rounded-2xl font-bold text-text outline-none focus:border-primary transition-all text-sm"
                    >
                        {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    <select
                        value={filters.difficulty}
                        onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                        className="px-6 py-3 bg-card border-2 border-primary/10 rounded-2xl font-bold text-text outline-none focus:border-primary transition-all text-sm"
                    >
                        {['Any', '1', '2', '3', '4', '5'].map(d => (
                            <option key={d} value={d}>Level {d}</option>
                        ))}
                    </select>

                    <div className="flex bg-card border-2 border-primary/10 rounded-2xl overflow-hidden p-1 shadow-sm">
                        <button
                            onClick={revealAll}
                            className="px-4 py-2 hover:bg-primary/10 text-primary text-xs font-black uppercase tracking-wider rounded-xl transition-colors"
                        >
                            Reveal All
                        </button>
                        <div className="w-px bg-primary/10 my-1 mx-1" />
                        <button
                            onClick={hideAll}
                            className="px-4 py-2 hover:bg-primary/10 text-primary text-xs font-black uppercase tracking-wider rounded-xl transition-colors"
                        >
                            Hide All
                        </button>
                    </div>
                </div>
            </header>

            <div className="space-y-6">
                {loading ? (
                    <div className="py-20 text-center animate-pulse">
                        <Zap className="w-12 h-12 text-primary/20 mx-auto mb-4" />
                        <p className="text-text/30 font-black uppercase tracking-[0.2em]">Synchronizing Repository...</p>
                    </div>
                ) : questions.length === 0 ? (
                    <div className="py-20 text-center bg-card rounded-[40px] border-2 border-dashed border-primary/10">
                        <Search className="w-12 h-12 text-text/20 mx-auto mb-4" />
                        <p className="text-text/40 font-bold">No questions match your filters.</p>
                    </div>
                ) : (
                    pageQuestions.map((q, idx) => {
                        const isRevealed = revealedIds.has(q.id);
                        const questionNumber = globalOffset + idx + 1;
                        return (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                                key={q.id}
                                className="group bg-card rounded-[32px] p-8 border border-primary/10 shadow-lg hover:shadow-2xl hover:border-primary/30 transition-all duration-500"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase tracking-widest">
                                            {q.subject}
                                        </span>
                                        <span className="px-3 py-1 bg-accent/10 text-accent text-[10px] font-black rounded-full uppercase tracking-widest">
                                            Lvl {q.difficulty}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => toggleReveal(q.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                            isRevealed
                                                ? "bg-text/5 text-text/40"
                                                : "bg-primary text-white shadow-lg shadow-primary/20"
                                        )}
                                    >
                                        {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                        {isRevealed ? 'Hide Answer' : 'Show Answer'}
                                    </button>
                                </div>

                                <h3 className="text-xl font-bold text-text mb-6 leading-relaxed">
                                    <span className="text-primary/40 mr-3">#{questionNumber.toString().padStart(2, '0')}</span>
                                    {q.question_text}
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                                    {q.options?.map((opt, i) => {
                                        const label = String.fromCharCode(65 + i);
                                        const isCorrect = label === q.correct_answer;
                                        return (
                                            <div
                                                key={i}
                                                className={cn(
                                                    "p-4 rounded-2xl border-2 transition-all duration-300 flex items-center gap-4",
                                                    isRevealed && isCorrect
                                                        ? "border-success bg-success/10 text-success"
                                                        : "border-primary/5 bg-primary/5 text-text/60"
                                                )}
                                            >
                                                <span className={cn(
                                                    "w-6 h-6 flex items-center justify-center rounded text-[10px] font-black",
                                                    isRevealed && isCorrect ? "bg-success text-white" : "bg-primary/10 text-primary"
                                                )}>
                                                    {label}
                                                </span>
                                                <span className="text-sm font-semibold">{opt}</span>
                                                {isRevealed && isCorrect && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                                            </div>
                                        );
                                    })}
                                </div>

                                <AnimatePresence>
                                    {isRevealed && q.explanation && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-4 pt-6 border-t border-primary/10">
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-text/40 mb-3">Rationale</h4>
                                                <p className="text-sm text-text/80 leading-relaxed italic">
                                                    {q.explanation}
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })
                )}
            </div>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-3">
                    <button
                        onClick={() => goToPage(page - 1)}
                        disabled={page === 0}
                        className="p-3 rounded-xl bg-card border border-primary/10 text-primary disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary/10 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => goToPage(i)}
                                className={cn(
                                    "w-10 h-10 rounded-xl text-sm font-black transition-all",
                                    page === i
                                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                                        : "bg-card border border-primary/10 text-text/40 hover:text-primary hover:bg-primary/10"
                                )}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => goToPage(page + 1)}
                        disabled={page === totalPages - 1}
                        className="p-3 rounded-xl bg-card border border-primary/10 text-primary disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary/10 transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}

            <footer className="mt-20 py-10 border-t border-primary/10 text-center">
                <p className="text-text/30 text-xs font-black uppercase tracking-[0.3em]">End of clinical repository</p>
            </footer>
        </div>
    );
}
