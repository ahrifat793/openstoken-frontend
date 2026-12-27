'use client';

import { Moon, Sun } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { LANG_COOKIE, savePreference } from '@/lib/preferences';
import { cn } from '@/lib/utils';
import { useTheme } from './ThemeProvider';

const toggleClass =
    'flex h-9 min-w-9 shrink-0 items-center justify-center text-os-muted transition hover:text-os-text aria-busy:cursor-progress aria-busy:opacity-60 pointer-coarse:h-11 pointer-coarse:min-w-11';

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const text = useText().ui;
    const Icon = theme === 'dark' ? Sun : Moon;
    const label = theme === 'dark' ? text.lightMode : text.darkMode;
    return (
        <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={label} title={label} className={toggleClass}>
            <Icon key={theme} aria-hidden className="size-[18px] animate-rise-in" />
        </button>
    );
}

/** Shows the name of the other language, in that language */
export function LanguageToggle() {
    const router = useRouter();
    const [changing, startChange] = useTransition();
    const next = useLang() === 'en' ? 'bn' : 'en';

    function change() {
        savePreference(LANG_COOKIE, next);
        // The server sends the same page again in the new language
        startChange(() => router.refresh());
    }

    return (
        <button type="button" lang={next} onClick={change} aria-busy={changing || undefined} className={cn(toggleClass, 'px-1')}>
            {next === 'bn' ? 'বাংলা' : 'English'}
        </button>
    );
}
