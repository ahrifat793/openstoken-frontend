'use client';

import { useSearchParams } from 'next/navigation';

/** Keeps the open tab in the link (?tab=...), so a reload or a shared link opens the same one */
export function useTabParam(first: string) {
    const params = useSearchParams();

    function setTab(tab: string) {
        const next = new URLSearchParams(params);
        next.set('tab', tab);
        // This way Next.js does not ask the server for the same page again
        window.history.replaceState(null, '', `?${next}`);
    }

    return [params.get('tab') ?? first, setTab] as const;
}
