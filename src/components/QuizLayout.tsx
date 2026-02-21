'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Timer, ClipboardList, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizLayoutProps {
    title: string;
    currentStep: number;
    totalSteps: number;
    timeRemaining?: number; // in seconds
    children: React.ReactNode;
}

export function QuizLayout({ title, currentStep, totalSteps, timeRemaining, children }: QuizLayoutProps) {
    const progress = (currentStep / totalSteps) * 100;

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="p-10 max-w-5xl mx-auto min-h-screen">
            <header className="mb-12 flex flex-col gap-6">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-black text-text mb-1 uppercase tracking-tight">{title}</h1>
                        <div className="flex items-center gap-4 text-text/40 font-bold text-sm uppercase tracking-widest">
                            <span className="flex items-center gap-1.5"><ClipboardList className="w-4 h-4" /> Question {currentStep} of {totalSteps}</span>
                            {timeRemaining !== undefined && (
                                <span className={cn(
                                    "flex items-center gap-1.5",
                                    timeRemaining < 60 ? "text-danger animate-pulse" : "text-primary"
                                )}>
                                    <Timer className="w-4 h-4" /> {formatTime(timeRemaining)}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-4xl font-black text-primary/20">{Math.round(progress)}%</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="h-4 w-full bg-primary/5 rounded-full overflow-hidden border border-primary/10">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-primary shadow-[0_0_20px_rgba(var(--primary),0.3)]"
                    />
                </div>
            </header>

            <main>
                {children}
            </main>
        </div>
    );
}
