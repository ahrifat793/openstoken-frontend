import 'server-only';
import { cookies } from 'next/headers';
import { getText } from '@/i18n';
import { LANG_COOKIE, THEME_COOKIE, type Lang, type Theme } from '@/lib/preferences';

export async function readTheme(): Promise<Theme> {
    return (await cookies()).get(THEME_COOKIE)?.value === 'light' ? 'light' : 'dark';
}

export async function readLang(): Promise<Lang> {
    return (await cookies()).get(LANG_COOKIE)?.value === 'bn' ? 'bn' : 'en';
}

/** All texts in the chosen language, for server components. Client components use useText(). */
export async function readText() {
    return getText(await readLang());
}
