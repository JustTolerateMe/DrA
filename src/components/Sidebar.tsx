'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    ClipboardCheck,
    History,
    Settings,
    Stethoscope,
    Layers,
    Bookmark,
    Target,
    Zap,
    GraduationCap,
    Snowflake
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { quizService } from '@/services/quizService';
import { SnowEffect } from './SnowEffect';

const navSections = [
    {
        label: 'Study',
        items: [
            { href: '/', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/practice', label: 'Practice', icon: Target }, // Changed icon to Target
            { href: '/rapid-review', label: 'Rapid Review', icon: Zap }, // Added Rapid Review
            { href: '/practice/short-answer', label: 'Flashcards', icon: Layers },
            { href: '/exam', label: 'Exam Mode', icon: GraduationCap }, // Changed icon to GraduationCap
        ],
    },
    {
        label: 'Review',
        items: [
            { href: '/review', label: 'Review Due', icon: History },
            { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
        ],
    },
    {
        label: 'Other',
        items: [
            { href: '/settings', label: 'Settings', icon: Settings },
        ],
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const [reviewCount, setReviewCount] = React.useState<number>(0);
    const [snowing, setSnowing] = React.useState<boolean>(false);

    React.useEffect(() => {
        const savedSnow = localStorage.getItem('dra-snow') === 'true';
        setSnowing(savedSnow);
    }, []);

    React.useEffect(() => {
        const fetchCount = async () => {
            try {
                const count = await quizService.getReviewDueCount();
                setReviewCount(count);
            } catch (err) {
                console.error("Failed to fetch review count:", err);
            }
        };
        fetchCount();
        // Refresh every minute
        const interval = setInterval(fetchCount, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-card border-r border-primary/20 p-6 flex flex-col gap-6 z-50">
            <div className="flex items-center gap-3 px-2">
                <div className="p-2 bg-primary rounded-lg">
                    <Stethoscope className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-primary tracking-tight">DrA</h1>
            </div>

            <nav className="flex flex-col gap-5">
                {navSections.map((section) => (
                    <div key={section.label}>
                        <p className="text-[10px] font-black text-text/30 uppercase tracking-widest mb-2 ml-4">
                            {section.label}
                        </p>
                        <div className="flex flex-col gap-1">
                            {section.items.map((item) => {
                                const isActive = pathname === item.href;
                                const isReview = item.href === '/review';

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative",
                                            isActive
                                                ? "bg-primary text-white shadow-lg shadow-primary/20"
                                                : "text-text/60 hover:bg-primary/10 hover:text-primary"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className={cn(
                                                "w-5 h-5",
                                                isActive ? "text-white" : "text-primary group-hover:scale-110 transition-transform"
                                            )} />
                                            <span className="font-medium text-sm">{item.label}</span>
                                        </div>
                                        {isReview && reviewCount > 0 && !isActive && (
                                            <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-black rounded-full shadow-sm">
                                                {reviewCount}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="mt-auto flex flex-col gap-3">
                <button
                    onClick={() => {
                        const next = !snowing;
                        setSnowing(next);
                        localStorage.setItem('dra-snow', String(next));
                    }}
                    className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full",
                        snowing
                            ? "bg-primary/10 text-primary"
                            : "text-text/40 hover:bg-primary/5 hover:text-primary"
                    )}
                >
                    <Snowflake className={cn("w-5 h-5", snowing && "animate-spin")} style={snowing ? { animationDuration: '3s' } : undefined} />
                    <span className="font-medium text-sm">Let it Snow</span>
                </button>
                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <p className="text-xs text-text/40 mb-1 uppercase tracking-wider font-bold">Performance</p>
                    <p className="text-sm font-semibold text-text">Medical Quiz Platform</p>
                </div>
            </div>
            {snowing && <SnowEffect />}
        </aside>
    );
}
