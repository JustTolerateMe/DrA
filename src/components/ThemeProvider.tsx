'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeName } from '../types';
import { THEMES, DEFAULT_THEME } from '../constants/themes';

interface ThemeContextType {
    theme: ThemeName;
    setTheme: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [themeName, setThemeName] = useState<ThemeName>('sage-lavender');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('dra-theme') as ThemeName;
        if (savedTheme && THEMES.some(t => t.name === savedTheme)) {
            setThemeName(savedTheme);
        }
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        const theme = THEMES.find(t => t.name === themeName) || DEFAULT_THEME;

        document.body.style.setProperty('--bg', theme.colors.bg);
        document.body.style.setProperty('--card', theme.colors.card);
        document.body.style.setProperty('--primary', theme.colors.primary);
        document.body.style.setProperty('--accent', theme.colors.accent);
        document.body.style.setProperty('--text', theme.colors.text);
        document.body.style.setProperty('--success', theme.colors.success);
        document.body.style.setProperty('--danger', theme.colors.danger);

        // Apply color-scheme to help browser with native UI elements (dropdowns, etc)
        const isDark = theme.name === 'midnight-scholar';
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

        localStorage.setItem('dra-theme', themeName);
    }, [themeName, mounted]);

    return (
        <ThemeContext.Provider value={{ theme: themeName, setTheme: setThemeName }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
