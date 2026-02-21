'use client';
import { Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBookmark } from '@/hooks/useBookmark';

export function BookmarkButton({ questionId }: { questionId: string }) {
    const { isBookmarked, toggleBookmark } = useBookmark(questionId);
    return (
        <button
            onClick={toggleBookmark}
            className="ml-auto p-2 rounded-xl hover:bg-primary/10 transition-colors"
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark this question'}
        >
            <Bookmark className={cn(
                "w-5 h-5 transition-colors",
                isBookmarked ? "fill-primary text-primary" : "text-text/60 hover:text-primary"
            )} />
        </button>
    );
}
