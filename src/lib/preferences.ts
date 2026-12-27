/** Theme and language are kept in cookies, so the server can send the right page the first time. */
export type Theme = 'light' | 'dark';
export type Lang = 'en' | 'bn';

export const THEME_COOKIE = 'openstoken-theme';
export const LANG_COOKIE = 'openstoken-lang';

export const ONE_YEAR = 60 * 60 * 24 * 365;

/** Only for the browser */
export function savePreference(name: typeof THEME_COOKIE | typeof LANG_COOKIE, value: Theme | Lang) {
    document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}
