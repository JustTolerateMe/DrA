'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export function useFetchSubjects(typeFilter?: string) {
    const [subjects, setSubjects] = useState<string[]>(['All']);

    useEffect(() => {
        const fetchMetadata = async () => {
            let query = supabase.from('questions').select('subject');
            if (typeFilter) query = query.eq('type', typeFilter);
            const { data } = await query;
            if (data) {
                const subs = Array.from(new Set(data.map((q: any) => q.subject)));
                setSubjects(['All', ...subs]);
            }
        };
        fetchMetadata();
    }, [typeFilter]);

    return subjects;
}
