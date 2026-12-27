import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// text-h2, text-display and the others are our own sizes; without this tailwind-merge takes them for colours
const merge = extendTailwindMerge({
    extend: { classGroups: { 'font-size': [{ text: ['display', 'h2', 'h3', 'lede'] }] } },
});

export function cn(...inputs: ClassValue[]) {
    return merge(clsx(inputs));
}

export function initials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

/** Whether one of the texts has the search in it. An empty search is in every text. */
export function includesText(search: string, ...texts: (string | null)[]) {
    const term = search.toLowerCase();
    return texts.some((text) => text?.toLowerCase().includes(term));
}

const PER_PAGE = 20;

/** One page of a list that is already here. "wanted" comes from the address: a wrong page becomes the first or last one. */
export function pageOf<T>(rows: T[], wanted: string | null) {
    const page = Math.min(Math.max(1, Math.floor(Number(wanted)) || 1), Math.max(1, Math.ceil(rows.length / PER_PAGE)));
    return { page, perPage: PER_PAGE, rows: rows.slice((page - 1) * PER_PAGE, page * PER_PAGE) };
}
