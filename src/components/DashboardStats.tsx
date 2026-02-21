'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, Calendar, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardStats } from '../types';

interface DashboardStatsProps {
    stats: DashboardStats;
}

export function DashboardStatsDisplay({ stats }: DashboardStatsProps) {
    const cards = [
        {
            label: 'Total Solved',
            value: stats.totalSolved,
            icon: Trophy,
            color: 'text-primary',
            bg: 'bg-primary/10'
        },
        {
            label: 'Accuracy',
            value: `${stats.overallAccuracy.toFixed(1)}%`,
            icon: Target,
            color: 'text-accent',
            bg: 'bg-accent/10'
        },
        {
            label: 'Study Streak',
            value: `${stats.studyStreak} Days`,
            icon: Calendar,
            color: 'text-success',
            bg: 'bg-success/10'
        },
        {
            label: 'Due Today',
            value: stats.questionsDueToday,
            icon: Clock,
            color: 'text-danger',
            bg: 'bg-danger/10'
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card, idx) => (
                <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-card p-6 rounded-3xl shadow-lg border border-primary/5 flex items-center gap-5"
                >
                    <div className={cn("p-4 rounded-2xl", card.bg)}>
                        <card.icon className={cn("w-6 h-6", card.color)} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-text/40 uppercase tracking-widest">{card.label}</p>
                        <p className="text-2xl font-black text-text">{card.value}</p>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
