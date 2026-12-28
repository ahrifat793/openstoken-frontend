import 'server-only';
import { cookies } from 'next/headers';
import { getText } from '@/i18n';
import { AI_NOTICE_COOKIE, LANG_COOKIE, ONE_YEAR, THEME_COOKIE, type Lang, type Theme } from '@/lib/preferences';

export async function readTheme(): Promise<Theme> {
    return (await cookies()).get(THEME_COOKIE)?.value === 'light' ? 'light' : 'dark';
}

export async function readLang(): Promise<Lang> {
    return (await cookies()).get(LANG_COOKIE)?.value === 'bn' ? 'bn' : 'en';
}

/** Whether this user has read what is sent to OpenAI */
export async function hasReadAiNotice(userId: number) {
    return (await cookies()).get(AI_NOTICE_COOKIE)?.value === String(userId);
}

/** Only in a route of app/api, a page can't change cookies */
export async function writePreferences(theme: Theme, lang: Lang) {
    const jar = await cookies();
    const options = { path: '/', maxAge: ONE_YEAR, sameSite: 'lax' } as const;
    jar.set(THEME_COOKIE, theme, options);
    jar.set(LANG_COOKIE, lang, options);
}

/** All texts in the chosen language, for server components. Client components use useText(). */
export async function readText() {
    return getText(await readLang());
}
