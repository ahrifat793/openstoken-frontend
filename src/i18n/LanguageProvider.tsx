'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Lang } from '@/lib/preferences';
import { getText } from '.';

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
