/** Theme and language are kept in cookies, so the server can send the right page the first time. */
export type Theme = 'light' | 'dark';
export type Lang = 'en' | 'bn';

export const THEME_COOKIE = 'openstoken-theme';
export const LANG_COOKIE = 'openstoken-lang';

/** The id of the user who has read the notice about AI. The next user of the same browser gets it too. */
export const AI_NOTICE_COOKIE = 'openstoken-ai-notice';

export const ONE_YEAR = 60 * 60 * 24 * 365;

/** Only for the browser */
export function savePreference(name: typeof THEME_COOKIE | typeof LANG_COOKIE | typeof AI_NOTICE_COOKIE, value: Theme | Lang | number) {
    document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}
