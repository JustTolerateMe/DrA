import React from 'react';
import { analyticsService } from '@/services/analyticsService';
import { DashboardStatsDisplay } from '@/components/DashboardStats';
import {
  AccuracyBySubjectChart,
  AccuracyByDifficultyChart,
  ConfidenceVsAccuracyChart
} from '@/components/Charts';
import { Stethoscope, ArrowRight, Brain, Filter, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DashboardPage() {
  const stats = await analyticsService.getDashboardStats();
  const hasData = stats.totalSolved > 0;

  return (
    <div className="p-10 max-w-7xl mx-auto pb-32">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-text mb-2">Welcome Back, Doctor</h1>
          <p className="text-text/60 font-medium italic">Here's your clinical performance overview.</p>
        </div>
        <div className="flex gap-4">
          <Link
            href="/practice"
            className="px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 hover:scale-105 transition-all"
          >
            Start Practice <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <DashboardStatsDisplay stats={stats} />

      {!hasData ? (
        <div className="mt-12 bg-card/50 border-2 border-dashed border-primary/10 rounded-[40px] p-20 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
            <BarChart3 className="w-10 h-10 text-primary opacity-40" />
          </div>
          <h2 className="text-2xl font-black text-text mb-2">Clinical Data Baseline</h2>
          <p className="text-text/60 max-w-md font-medium italic">
            Your performance metrics will populate here once you begin your clinical practice sessions.
          </p>
          <Link
            href="/practice"
            className="mt-8 text-primary font-black uppercase tracking-widest text-sm hover:underline"
          >
            Begin First Session →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
          <AccuracyBySubjectChart data={stats.accuracyBySubject} />
          <AccuracyByDifficultyChart data={stats.accuracyByDifficulty} />
          <div className="lg:col-span-2">
            <ConfidenceVsAccuracyChart data={stats.confidenceVsAccuracy} />
          </div>
        </div>
      )}

      <section className="mt-16 bg-accent/5 rounded-[40px] p-10 border border-accent/10 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-text mb-2 flex items-center gap-3">
            <Brain className="w-6 h-6 text-accent" /> Ready for a session?
          </h2>
          <p className="text-text/60 mb-8 max-w-xl font-medium">
            Personalized exam mode allows you to target specific subjects and difficulties.
            Set your goals and track your clinical reasoning speed.
          </p>
          <div className="flex gap-4">
            <Link
              href="/exam"
              className="px-8 py-4 bg-accent text-white rounded-2xl font-bold shadow-xl shadow-accent/20 flex items-center gap-2 hover:scale-105 transition-all"
            >
              Enter Exam Mode <Filter className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
          <Stethoscope className="w-64 h-64 text-accent rotate-12" />
        </div>
      </section>
    </div>
  );
}
