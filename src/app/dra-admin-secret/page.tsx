'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { validateQuestionJSON } from '@/services/validationService';
import { Question } from '@/types';
import {
    ShieldCheck,
    Upload,
    Trash2,
    RefreshCcw,
    Database,
    FileJson,
    AlertCircle,
    CheckCircle2,
    Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPage() {
    const [password, setPassword] = useState('');
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info', message: string } | null>(null);
    const [stats, setStats] = useState<{ total: number, bySubject: Record<string, number> } | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const checkPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'ILoveAnnie') {
            setIsAuthorized(true);
            fetchStats();
        } else {
            setStatus({ type: 'error', message: 'Unauthorized entry attempted. Credentials invalid.' });
        }
    };

    const fetchStats = async () => {
        const { data: questions, error } = await supabase.from('questions').select('subject');
        if (error) {
            setStatus({ type: 'error', message: error.message });
            return;
        }

        const bySubject = questions.reduce((acc: any, q) => {
            acc[q.subject] = (acc[q.subject] || 0) + 1;
            return acc;
        }, {});

        setStats({ total: questions.length, bySubject });
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                const validation = validateQuestionJSON(json);

                if (!validation.valid) {
                    setStatus({ type: 'error', message: 'Validation failed: ' + validation.errors.join(', ') });
                    return;
                }

                setStatus({ type: 'info', message: 'Uploading clinical database...' });

                const formattedQuestions = json.questions.map((q: any) => ({
                    id: q.question_id,
                    subject: q.subject,
                    subtopic: q.subtopic,
                    cognitive_level: q.cognitive_level,
                    difficulty: q.difficulty,
                    type: q.type,
                    question_text: q.question,
                    options: q.options,
                    correct_answer: q.correct_answer,
                    explanation: q.explanation
                }));

                const { error } = await supabase.from('questions').upsert(formattedQuestions);

                if (error) throw error;

                setStatus({ type: 'success', message: `Successfully synchronized ${formattedQuestions.length} medical records.` });
                fetchStats();
            } catch (err: any) {
                setStatus({ type: 'error', message: 'Sync error: ' + err.message });
            } finally {
                setIsUploading(false);
                // Reset input
                e.target.value = '';
            }
        };
        reader.readAsText(file);
    };

    const deleteBySubject = async (subject: string) => {
        if (!confirm(`Permanently remove all records for '${subject}'?`)) return;
        const { error } = await supabase.from('questions').delete().eq('subject', subject);
        if (error) setStatus({ type: 'error', message: error.message });
        else {
            setStatus({ type: 'success', message: `Records for ${subject} purged.` });
            fetchStats();
        }
    };

    const bulkDelete = async () => {
        if (!confirm('CRITICAL: PURGE ENTIRE CLINICAL REPOSITORY? This action cannot be reversed.')) return;
        const { error } = await supabase.from('questions').delete().neq('id', 'temp');
        if (error) setStatus({ type: 'error', message: error.message });
        else {
            setStatus({ type: 'success', message: 'Entire repository has been purged.' });
            fetchStats();
        }
    };

    const rebuildReviewSchedule = async () => {
        setStatus({ type: 'info', message: 'Recalibrating review algorithm...' });
        const { data: questions } = await supabase.from('questions').select('id');
        if (!questions) return;

        const scheduleData = questions.map(q => ({
            question_id: q.id,
            correct_streak: 0,
            next_review_date: new Date().toISOString()
        }));

        const { error } = await supabase.from('review_schedule').upsert(scheduleData);
        if (error) setStatus({ type: 'error', message: error.message });
        else setStatus({ type: 'success', message: 'Review schedule recalibrated to zero baseline.' });
    };

    if (!isAuthorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg p-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-card p-10 rounded-[40px] shadow-2xl border border-primary/20"
                >
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-3xl font-black text-center text-text mb-2">Restricted Access</h2>
                    <p className="text-center text-text/60 mb-8 font-medium italic">Administrative credentials required for DrA core access.</p>

                    <form onSubmit={checkPassword} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-text/40 uppercase tracking-widest ml-1">Access Token</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-6 py-4 bg-primary/5 rounded-2xl border-2 border-primary/10 font-bold focus:border-primary transition-all outline-none"
                                placeholder="••••••••••••"
                                autoFocus
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            Log into Dashboard
                        </button>
                    </form>

                    {status && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-6 text-center text-danger font-bold text-sm"
                        >
                            {status.message}
                        </motion.p>
                    )}
                </motion.div>
            </div>
        );
    }

    return (
        <div className="p-10 max-w-6xl mx-auto pb-32">
            <header className="mb-12 flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-black text-text mb-2 flex items-center gap-4">
                        <ShieldCheck className="w-10 h-10 text-primary" /> DrA Console
                    </h1>
                    <p className="text-text/60 font-medium italic">Advanced medical data management & repository synchronization.</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={fetchStats}
                        className="p-3 bg-card border border-primary/20 rounded-xl hover:bg-primary/5 transition-colors"
                        title="Refresh Metadata"
                    >
                        <RefreshCcw className="w-5 h-5 text-primary" />
                    </button>
                </div>
            </header>

            <AnimatePresence>
                {status && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-10"
                    >
                        <div className={`p-6 rounded-3xl border-2 flex gap-4 items-center ${status.type === 'error' ? 'bg-danger/10 border-danger/20 text-danger' :
                                status.type === 'success' ? 'bg-success/10 border-success/20 text-success' :
                                    'bg-primary/10 border-primary/20 text-primary'
                            }`}>
                            {status.type === 'error' ? <AlertCircle className="w-6 h-6 shrink-0" /> : <CheckCircle2 className="w-6 h-6 shrink-0" />}
                            <span className="font-bold">{status.message}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Stats Summary */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-card p-10 rounded-[40px] shadow-xl border border-primary/10 relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-xl font-black text-text/40 uppercase tracking-widest mb-8 flex items-center gap-3">
                                <Database className="w-5 h-5" /> Database Overview
                            </h2>
                            <div className="flex items-baseline gap-4">
                                <span className="text-7xl font-black text-primary">{stats?.total || 0}</span>
                                <span className="text-xl font-black text-text/40 uppercase tracking-widest">Active Records</span>
                            </div>
                        </div>
                        <div className="absolute right-[-20px] top-[-20px] opacity-5">
                            <Database className="w-48 h-48 text-primary" />
                        </div>
                    </div>

                    <div className="bg-card p-10 rounded-[40px] shadow-xl border border-primary/10">
                        <h2 className="text-xl font-black text-text/40 uppercase tracking-widest mb-8">Subject Distribution</h2>
                        <div className="space-y-4">
                            {stats && Object.entries(stats.bySubject).map(([sub, count]) => (
                                <div key={sub} className="flex justify-between items-center p-4 bg-primary/5 rounded-2xl group hover:bg-primary/10 transition-colors">
                                    <div>
                                        <p className="font-black text-text">{sub}</p>
                                        <p className="text-xs text-text/40 uppercase tracking-wider font-bold">{count} Questions</p>
                                    </div>
                                    <button
                                        onClick={() => deleteBySubject(sub)}
                                        className="p-3 text-text/20 hover:text-danger hover:bg-danger/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Actions Panel */}
                <div className="space-y-8">
                    <div className="bg-card p-10 rounded-[40px] shadow-xl border border-primary/10">
                        <h2 className="text-xl font-black text-text/40 uppercase tracking-widest mb-8">Sync Data</h2>

                        <label className="block w-full text-center p-8 bg-primary/5 border-2 border-dashed border-primary/20 rounded-3xl cursor-pointer hover:bg-primary/10 hover:border-primary transition-all group">
                            <input
                                type="file"
                                className="hidden"
                                accept=".json"
                                onChange={handleFileUpload}
                                disabled={isUploading}
                            />
                            <div className="flex flex-col items-center gap-4">
                                <div className="p-4 bg-primary rounded-2xl shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                                    <Upload className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="font-black text-text">Upload JSON</p>
                                    <p className="text-xs text-text/40 uppercase tracking-widest mt-1 font-bold">Standard Schema</p>
                                </div>
                            </div>
                        </label>

                        <div className="mt-4 p-4 bg-accent/5 rounded-2xl flex gap-3 italic text-xs font-semibold text-accent leading-relaxed">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            Ensure JSON follows the clinical schema metadata.
                        </div>
                    </div>

                    <div className="bg-card p-10 rounded-[40px] shadow-xl border border-primary/10 space-y-4">
                        <h2 className="text-xl font-black text-text/40 uppercase tracking-widest mb-4">Maintenance</h2>
                        <button
                            onClick={rebuildReviewSchedule}
                            className="w-full p-5 bg-text/5 text-text rounded-2xl font-black transition-all hover:bg-primary/10 hover:text-primary flex items-center justify-center gap-3"
                        >
                            <RefreshCcw className="w-5 h-5" /> Recalibrate SM-2
                        </button>
                        <button
                            onClick={bulkDelete}
                            className="w-full p-5 bg-danger/5 text-danger rounded-2xl font-black transition-all hover:bg-danger hover:text-white flex items-center justify-center gap-3"
                        >
                            <Trash2 className="w-5 h-5" /> Purge Repository
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
