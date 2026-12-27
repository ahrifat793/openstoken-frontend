/** Each check gives the name of a text in i18n (validation), or undefined when the value is fine */
import type { Dictionary } from '@/i18n/en';

type Problem = keyof Dictionary['validation'] | undefined;

export const EMAIL_DOMAIN = '@seu.edu.bd';

export function checkName(name: string): Problem {
    return name.trim() ? undefined : 'nameRequired';
}

export function checkEmail(email: string): Problem {
    const value = email.trim().toLowerCase();
    if (!value) return 'emailRequired';
    return /^[^\s@]+@[^\s@]+$/.test(value) && value.endsWith(EMAIL_DOMAIN) ? undefined : 'emailDomain';
}

/** The same rule as FastAPI: only full http and https links */
export function checkLink(link: string): Problem {
    const value = link.trim();
    if (!value) return 'linkRequired';
    return /^https?:\/\/\S+$/i.test(value) && URL.canParse(value) ? undefined : 'linkWrong';
}

export function checkNewPassword(password: string): Problem {
    if (password.length < 8) return 'passwordShort';
    return password.length > 128 ? 'passwordLong' : undefined;
}

export function checkMatch(password: string, confirmation: string): Problem {
    return password === confirmation ? undefined : 'passwordMatch';
}
