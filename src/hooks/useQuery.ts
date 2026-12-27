'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useRef, useTransition } from 'react';

/** Search, filters and the page number live in the address. When they change, the server sends new data. */
export function useQuery() {
    const router = useRouter();
    const pathname = usePathname();
    const current = useSearchParams().toString();
    const [loading, start] = useTransition();
    // The address changes only when the new data is here. A second change until then must keep the first.
    const wanted = useRef(current);
    if (!loading) wanted.current = current;

    /** An empty value takes the name out of the address */
    function setQuery(changes: Record<string, string | undefined>) {
        const next = new URLSearchParams(wanted.current);
        for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        wanted.current = next.toString();
        start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
    }

    return { setQuery, loading };
}
