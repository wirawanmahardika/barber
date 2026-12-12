import { useEffect, useState } from 'react';
import type { LandingTheme } from '@/types/barber';

const PUBLIC_STORAGE_KEY = 'barber_public_theme';
const ADMIN_STORAGE_KEY = 'barber_admin_theme';
const PUBLIC_EVENT = 'barber-public-theme-change';

function readStoredTheme(key: string): LandingTheme | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const stored = window.localStorage.getItem(key);
        if (stored === 'dark' || stored === 'light') {
            return stored;
        }
    } catch {
        // Ignore storage errors
    }

    return null;
}

export function usePublicTheme(defaultTheme: LandingTheme = 'dark') {
    const [theme, setThemeState] = useState<LandingTheme>(
        () => readStoredTheme(PUBLIC_STORAGE_KEY) ?? defaultTheme,
    );

    useEffect(() => {
        const stored = readStoredTheme(PUBLIC_STORAGE_KEY);
        if (!stored) {
            setThemeState(defaultTheme);
        }
    }, [defaultTheme]);

    useEffect(() => {
        const handleSync = () => {
            setThemeState(readStoredTheme(PUBLIC_STORAGE_KEY) ?? defaultTheme);
        };

        window.addEventListener(PUBLIC_EVENT, handleSync);
        window.addEventListener('storage', handleSync);
        return () => {
            window.removeEventListener(PUBLIC_EVENT, handleSync);
            window.removeEventListener('storage', handleSync);
        };
    }, [defaultTheme]);

    const setTheme = (next: LandingTheme) => {
        setThemeState(next);
        try {
            window.localStorage.setItem(PUBLIC_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
        window.dispatchEvent(new Event(PUBLIC_EVENT));
    };

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    return { theme, setTheme, toggleTheme };
}

export function useAdminTheme(defaultTheme: LandingTheme = 'dark') {
    const [theme, setThemeState] = useState<LandingTheme>(
        () => readStoredTheme(ADMIN_STORAGE_KEY) ?? defaultTheme,
    );

    useEffect(() => {
        document.documentElement.setAttribute('data-admin-theme', theme);
        return () => {
            document.documentElement.removeAttribute('data-admin-theme');
        };
    }, [theme]);

    const setTheme = (next: LandingTheme) => {
        setThemeState(next);
        try {
            window.localStorage.setItem(ADMIN_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
    };

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    return { theme, setTheme, toggleTheme };
}
