'use client';

import { useSearchParams } from 'next/navigation';

/** Keeps the open tab in the link (?tab=...), so a reload or a shared link opens the same one */
export function useTabParam(first: string) {
    const tab = useSearchParams().get('tab') ?? first;
    // This way Next.js does not ask the server for the same page again
    return [tab, (next: string) => window.history.replaceState(null, '', `?tab=${next}`)] as const;
}
