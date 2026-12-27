'use client';

import { useAddress } from './useAddress';

/** The open tab, in the address as ?tab=... */
export function useTabParam(first: string) {
    const { params, setAddress } = useAddress();
    return [params.get('tab') ?? first, (tab: string) => setAddress({ tab })] as const;
}
