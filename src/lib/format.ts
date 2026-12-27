import type { Lang } from './preferences';

/** 28 December 2026. The time zone is fixed, so the server and the browser show the same day. */
export function formatDate(lang: Lang, date: string) {
    return new Date(date).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
    });
}
