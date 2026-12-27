'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { useServerText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { EXIT_MS } from './useMotion';

/** Deleting from a table: ask first, delete, then the row folds up and the page is loaded again */
export function useDeleteRow<T extends { id: number }>(remove: (row: T) => Promise<unknown>, message: (row: T) => string) {
    const router = useRouter();
    const serverText = useServerText();
    const [target, setTarget] = useState<T | null>(null);
    const [busy, setBusy] = useState(false);
    const [leaving, setLeaving] = useState<number | null>(null);

    async function confirm() {
        if (!target) return;
        setBusy(true);
        try {
            await remove(target);
            setLeaving(target.id);
            toast.success(message(target));
            setTimeout(() => router.refresh(), EXIT_MS);
        } catch (failure) {
            toast.error(serverText(toApiError(failure).message));
        }
        setBusy(false);
        setTarget(null);
    }

    return { target, busy, leaving, ask: setTarget, cancel: () => setTarget(null), confirm };
}
