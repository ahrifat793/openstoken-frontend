import type { Lang } from './preferences';

/** How many days from today, in Bangladesh. Yesterday is -1. */
export function daysUntil(date: string) {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

/** 28 December 2026. The time zone is fixed, so the server and the browser show the same day. */
export function formatDate(lang: Lang, date: string) {
    return new Date(date).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
    });
}
