'use client';

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    ScatterChart,
    Scatter,
    ZAxis,
} from 'recharts';
import { motion } from 'framer-motion';

interface ChartContainerProps {
    title: string;
    children: React.ReactNode;
}

const ChartContainer = ({ title, children }: ChartContainerProps) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card p-6 rounded-3xl shadow-lg border border-primary/5 h-[400px] flex flex-col"
    >
        <h3 className="text-lg font-bold text-text mb-6 uppercase tracking-wider opacity-60">{title}</h3>
        <div className="flex-1 w-full">
            {children}
        </div>
    </motion.div>
);

const tooltipStyle = {
    borderRadius: '16px',
    border: 'none',
    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.2)',
    backgroundColor: 'var(--card)',
    color: 'var(--text)',
};

export function AccuracyBySubjectChart({ data }: { data: Record<string, number> }) {
    const chartData = Object.entries(data).map(([name, accuracy]) => ({ name, accuracy }));

    return (
        <ChartContainer title="Accuracy by Subject">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--text)" strokeOpacity={0.1} horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis
                        dataKey="name"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                        width={100}
                        tick={{ fill: 'var(--text)', fontSize: 12, fontWeight: 600 }}
                    />
                    <Tooltip
                        cursor={{ fill: 'var(--primary)', opacity: 0.05 }}
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: 'var(--text)', fontWeight: 700 }}
                        itemStyle={{ color: 'var(--primary)' }}
                    />
                    <Bar
                        dataKey="accuracy"
                        fill="var(--primary)"
                        radius={[0, 8, 8, 0]}
                        barSize={20}
                    />
                </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
}

export function AccuracyByDifficultyChart({ data }: { data: Record<number, number> }) {
    const chartData = Object.entries(data).map(([difficulty, accuracy]) => ({
        subject: `Lvl ${difficulty}`,
        A: accuracy,
        fullMark: 100
    }));

    return (
        <ChartContainer title="Performance by Difficulty">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                    <PolarGrid stroke="var(--text)" strokeOpacity={0.15} />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text)', fontSize: 12, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                        name="Accuracy"
                        dataKey="A"
                        stroke="var(--accent)"
                        fill="var(--accent)"
                        fillOpacity={0.3}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
}

export function ConfidenceVsAccuracyChart({ data }: { data: { confidence: number; accuracy: number }[] }) {
    return (
        <ChartContainer title="Confidence vs Accuracy">
            <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--text)" strokeOpacity={0.1} />
                    <XAxis
                        type="number"
                        dataKey="confidence"
                        name="Confidence"
                        domain={[1, 5]}
                        tick={{ fill: 'var(--text)', fontSize: 12 }}
                        label={{ value: 'Confidence', position: 'bottom', fill: 'var(--text)', fontSize: 12 }}
                    />
                    <YAxis
                        type="number"
                        dataKey="accuracy"
                        name="Accuracy"
                        domain={[0, 100]}
                        unit="%"
                        tick={{ fill: 'var(--text)', fontSize: 12 }}
                    />
                    <ZAxis type="number" range={[100, 1000]} />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3', stroke: 'var(--text)', strokeOpacity: 0.3 }}
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: 'var(--text)', fontWeight: 700 }}
                        itemStyle={{ color: 'var(--primary)' }}
                    />
                    <Scatter name="Correlation" data={data} fill="var(--primary)" />
                </ScatterChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
}
