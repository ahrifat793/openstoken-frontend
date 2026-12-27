'use client';

import { Moon, Sun } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useSaveSettings } from '@/hooks/useSaveSettings';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { LANG_COOKIE, savePreference, type Lang } from '@/lib/preferences';
import { cn } from '@/lib/utils';
import { useTheme } from './ThemeProvider';

const toggleClass =
    'flex h-9 min-w-9 shrink-0 items-center justify-center text-os-muted transition hover:text-os-text aria-busy:cursor-progress aria-busy:opacity-60 pointer-coarse:h-11 pointer-coarse:min-w-11';

/** With inAccount the choice is also saved for the user. Leave it out where nobody is signed in. */
type ToggleProps = { inAccount?: boolean };

export function ThemeToggle({ inAccount = false }: ToggleProps) {
    const { theme, setTheme } = useTheme();
    const { save, saving } = useSaveSettings();
    const text = useText().ui;
    const Icon = theme === 'dark' ? Sun : Moon;
    const label = theme === 'dark' ? text.lightMode : text.darkMode;

    async function change() {
        if (saving) return;
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        if (inAccount && !(await save({ dark_mode: next === 'dark' }))) setTheme(theme);
    }

    return (
        <button type="button" onClick={change} aria-label={label} title={label} className={toggleClass}>
            <Icon key={theme} aria-hidden className="size-[18px] animate-rise-in" />
        </button>
    );
}

export function useChangeLanguage() {
    const router = useRouter();
    const { save, saving } = useSaveSettings();
    const [refreshing, startRefresh] = useTransition();
    const changing = saving || refreshing;

    async function change(next: Lang, inAccount: boolean) {
        if (changing || (inAccount && !(await save({ language: next })))) return;
        savePreference(LANG_COOKIE, next);
        // The server sends the same page again in the new language
        startRefresh(() => router.refresh());
    }

    return { change, changing };
}

/** Shows the name of the other language, in that language */
export function LanguageToggle({ inAccount = false }: ToggleProps) {
    const { change, changing } = useChangeLanguage();
    const next = useLang() === 'en' ? 'bn' : 'en';
    return (
        <button type="button" lang={next} onClick={() => change(next, inAccount)} aria-busy={changing || undefined} className={cn(toggleClass, 'px-1')}>
            {next === 'bn' ? 'বাংলা' : 'English'}
        </button>
    );
}
