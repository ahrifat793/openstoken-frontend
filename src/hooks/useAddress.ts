'use client';

import { useSearchParams } from 'next/navigation';

/**
 * Keeps a tab, search or filter in the link, so a reload or a shared link shows the same.
 * For data that is already here: the server is not asked again. useQuery does ask it.
 */
export function useAddress() {
    const params = useSearchParams();

    /** An empty value takes the name out of the address */
    function setAddress(changes: Record<string, string | undefined>) {
        const next = new URLSearchParams(window.location.search);
        for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        window.history.replaceState(null, '', `?${next}`);
    }

    return { params, setAddress };
}
