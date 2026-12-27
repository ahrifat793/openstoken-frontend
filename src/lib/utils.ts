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
