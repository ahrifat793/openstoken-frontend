'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { savePreference, THEME_COOKIE, type Theme } from '@/lib/preferences';

const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void } | null>(null);

/** The server has already put the theme on <html>, so the wrong one is never seen */
export function ThemeProvider({ initialTheme, children }: { initialTheme: Theme; children: ReactNode }) {
    const [theme, setThemeState] = useState(initialTheme);

    function setTheme(next: Theme) {
        setThemeState(next);
        document.documentElement.dataset.theme = next;
        savePreference(THEME_COOKIE, next);
    }

    return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
}
