import type { Lang } from '@/lib/preferences';
import { bn } from './bn';
import { en, type Dictionary } from './en';

const dictionaries: Record<Lang, Dictionary> = { en, bn };

export function getText(lang: Lang) {
    return dictionaries[lang];
}
