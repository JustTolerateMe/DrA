import { Theme } from '../types';

export const THEMES: Theme[] = [
    {
        name: 'sage-lavender',
        label: 'Sage & Lavender',
        colors: {
            bg: '#f8faf9',
            card: '#ffffff',
            primary: '#7d9a8e',
            accent: '#9a8eb5',
            text: '#2d3330',
            success: '#4caf50',
            danger: '#f44336',
        },
    },
    {
        name: 'sunset-scholar',
        label: 'Sunset Scholar',
        colors: {
            bg: '#fff9f5',
            card: '#ffffff',
            primary: '#e67e22',
            accent: '#d35400',
            text: '#2c3e50',
            success: '#27ae60',
            danger: '#c0392b',
        },
    },
    {
        name: 'midnight-scholar',
        label: 'Midnight Scholar',
        colors: {
            bg: '#0f172a',
            card: '#1e293b',
            primary: '#38bdf8',
            accent: '#818cf8',
            text: '#f8fafc',
            success: '#22c55e',
            danger: '#ef4444',
        },
    },
    {
        name: 'soft-academia',
        label: 'Soft Academia',
        colors: {
            bg: '#f5f1e9',
            card: '#ffffff',
            primary: '#8c7851',
            accent: '#5d4037',
            text: '#3e2723',
            success: '#689f38',
            danger: '#d32f2f',
        },
    },
];

export const DEFAULT_THEME = THEMES[0];
