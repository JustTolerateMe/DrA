'use client';

import React from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { THEMES } from '@/constants/themes';
import { cn } from '@/lib/utils';
import { Palette, Check, Sparkles, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { quizService } from '@/services/quizService';

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();

    return (
        <div className="p-10 max-w-4xl mx-auto">
            <header className="mb-12">
                <h1 className="text-4xl font-black text-text mb-2 flex items-center gap-4">
                    <Palette className="w-10 h-10 text-primary" /> Appearance
                </h1>
                <p className="text-text/60 font-medium italic">Customize your study environment with artisan themes.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {THEMES.map((t, idx) => (
                    <motion.button
                        key={t.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => setTheme(t.name)}
                        className={cn(
                            "p-6 rounded-[32px] border-2 text-left transition-all duration-300 relative overflow-hidden group",
                            theme === t.name
                                ? "border-primary bg-card shadow-2xl shadow-primary/10 ring-4 ring-primary/5 scale-[1.02]"
                                : "border-primary/10 bg-card hover:border-primary/30 hover:shadow-xl"
                        )}
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-text mb-1">{t.label}</h3>
                                <p className="text-xs font-bold text-text/40 uppercase tracking-widest">
                                    {t.name.split('-').join(' ')}
                                </p>
                            </div>
                            {theme === t.name && (
                                <div className="bg-primary text-white p-2 rounded-full shadow-lg">
                                    <Check className="w-4 h-4" strokeWidth={3} />
                                </div>
                            )}
                        </div>

                        {/* Color Palette Preview */}
                        <div className="flex gap-2">
                            <div className="w-8 h-8 rounded-full border border-black/5" style={{ backgroundColor: t.colors.primary }} />
                            <div className="w-8 h-8 rounded-full border border-black/5" style={{ backgroundColor: t.colors.accent }} />
                            <div className="w-8 h-8 rounded-full border border-black/5" style={{ backgroundColor: t.colors.bg }} />
                            <div className="w-8 h-8 rounded-full border border-black/5" style={{ backgroundColor: t.colors.success }} />
                        </div>

                        {/* Decorative Sparkle */}
                        {theme === t.name && (
                            <motion.div
                                layoutId="sparkle"
                                className="absolute right-[-10px] bottom-[-10px] opacity-10"
                            >
                                <Sparkles className="w-24 h-24 text-primary" />
                            </motion.div>
                        )}
                    </motion.button>
                ))}
            </div>

            <div className="mt-16 p-8 bg-primary/5 rounded-[40px] border border-primary/10">
                <h2 className="text-xl font-bold text-text mb-4">Pro-tip for focus</h2>
                <p className="text-text/60 leading-relaxed font-semibold">
                    Switching to <span className="text-primary font-black">Midnight Scholar</span> in the evenings can reduce eye strain and help you maintain your study streak before bed.
                </p>
            </div>

            {/* Danger Zone */}
            <div className="mt-12 p-8 border-2 border-danger/20 rounded-[40px] bg-danger/5">
                <h2 className="text-xl font-black text-danger uppercase tracking-widest mb-4">Danger Zone</h2>
                <p className="text-text/60 mb-8 font-medium italic">Resetting your data will permanently remove all attempts, bookmarks, and review schedules. This cannot be undone.</p>
                <button
                    onClick={async (e) => {
                        if (confirm('Are you absolutely sure? This will PERMANENTLY delete your entire study history, bookmarks, and spaced repetition data.')) {
                            const btn = e.currentTarget;
                            const originalText = btn.innerText;
                            btn.disabled = true;
                            btn.innerText = 'PURGING CLINICAL RECORDS...';

                            try {
                                await quizService.resetAllData();
                                // Small delay to ensure DB propagation
                                await new Promise(resolve => setTimeout(resolve, 800));
                                alert('Clinical progress has been reset to zero baseline.');
                                window.location.href = '/?reset=true';
                            } catch (err: any) {
                                alert('Sync Error: ' + err.message);
                                btn.disabled = false;
                                btn.innerText = originalText;
                            }
                        }
                    }}
                    className="px-8 py-4 bg-danger text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-danger/20 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all"
                >
                    Reset All My Data
                </button>
            </div>
        </div>
    );
}
