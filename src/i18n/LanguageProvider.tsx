'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Lang } from '@/lib/preferences';
import { getText } from '.';
import { translateServerText } from './server-text';

const LangContext = createContext<Lang>('en');

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
    return <LangContext value={lang}>{children}</LangContext>;
}

export function useLang() {
    return useContext(LangContext);
}

/** All texts in the chosen language, for client components. Server components use readText(). */
export function useText() {
    return getText(useLang());
}

/** Shows a message of the server in the chosen language */
export function useServerText() {
    const lang = useLang();
    return (message: string) => translateServerText(lang, message);
}
