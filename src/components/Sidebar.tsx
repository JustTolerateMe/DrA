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
    Snowflake,
    ChevronLeft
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
    const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);

    React.useEffect(() => {
        const savedSnow = localStorage.getItem('dra-snow') === 'true';
        setSnowing(savedSnow);
        const savedCollapsed = localStorage.getItem('dra-sidebar-collapsed') === 'true';
        setIsCollapsed(savedCollapsed);
    }, []);

    const toggleCollapse = () => {
        const next = !isCollapsed;
        setIsCollapsed(next);
        localStorage.setItem('dra-sidebar-collapsed', String(next));
        // Dispatch custom event for layout to listen to
        window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: next }));
    };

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
        const interval = setInterval(fetchCount, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <aside className={cn(
            "fixed left-0 top-0 h-full bg-card border-r border-primary/20 flex flex-col transition-all duration-300 z-50",
            isCollapsed ? "w-20 p-4" : "w-64 p-6"
        )}>
            <div className={cn("flex items-center gap-3 px-2 mb-6", isCollapsed && "justify-center px-0")}>
                <div className="p-2 bg-primary rounded-lg shrink-0">
                    <Stethoscope className="w-6 h-6 text-white" />
                </div>
                {!isCollapsed && <h1 className="text-2xl font-bold text-primary tracking-tight">DrA</h1>}
                <button
                    onClick={toggleCollapse}
                    className={cn(
                        "ml-auto p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors",
                        isCollapsed && "absolute -right-3 top-10 bg-card border border-primary/20 rounded-full shadow-md ml-0"
                    )}
                >
                    <ChevronLeft className={cn("w-4 h-4 transition-transform", isCollapsed && "rotate-180")} />
                </button>
            </div>

            <nav className="flex flex-col gap-5 overflow-y-auto no-scrollbar">
                {navSections.map((section) => (
                    <div key={section.label}>
                        <p className={cn(
                            "text-[10px] font-black text-text/30 uppercase tracking-widest mb-2 ml-4 transition-opacity",
                            isCollapsed ? "opacity-0 h-0 mb-0 overflow-hidden" : "opacity-100"
                        )}>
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
                                        title={isCollapsed ? item.label : undefined}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative",
                                            isActive
                                                ? "bg-primary text-white shadow-lg shadow-primary/20"
                                                : "text-text/60 hover:bg-primary/10 hover:text-primary",
                                            isCollapsed && "justify-center px-0"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className={cn(
                                                "w-5 h-5 shrink-0",
                                                isActive ? "text-white" : "text-primary group-hover:scale-110 transition-transform"
                                            )} />
                                            {!isCollapsed && <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>}
                                        </div>
                                        {isReview && reviewCount > 0 && !isActive && !isCollapsed && (
                                            <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-black rounded-full shadow-sm">
                                                {reviewCount}
                                            </span>
                                        )}
                                        {isReview && reviewCount > 0 && isCollapsed && (
                                            <div className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full ring-2 ring-card" />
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
                    title={isCollapsed ? "Let it Snow" : undefined}
                    className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 w-full",
                        snowing
                            ? "bg-primary/10 text-primary"
                            : "text-text/40 hover:bg-primary/5 hover:text-primary",
                        isCollapsed && "justify-center px-0"
                    )}
                >
                    <Snowflake className={cn("w-5 h-5 shrink-0", snowing && "animate-spin")} style={snowing ? { animationDuration: '3s' } : undefined} />
                    {!isCollapsed && <span className="font-medium text-sm">Let it Snow</span>}
                </button>
                {!isCollapsed ? (
                    <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                        <p className="text-xs text-text/40 mb-1 uppercase tracking-wider font-bold">Performance</p>
                        <p className="text-sm font-semibold text-text">Medical Quiz Platform</p>
                    </div>
                ) : (
                    <div className="flex justify-center">
                        <div className="w-8 h-8 bg-primary/5 rounded-lg border border-primary/10 flex items-center justify-center">
                            <Target className="w-4 h-4 text-text/20" />
                        </div>
                    </div>
                )}
            </div>
            {snowing && <SnowEffect />}
        </aside>
    );
}
