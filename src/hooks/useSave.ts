'use client';

import { startTransition, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useServerText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';

/**
 * Saves a small change at once, such as a switch, and then asks the server for the new page.
 * "show" can set a useOptimistic state: it is seen until the page is new, and goes back when saving fails.
 */
export function useSave() {
    const router = useRouter();
    const serverText = useServerText();
    const [saving, start] = useTransition();
    // With fast clicks the changes are still sent one after another, in the right order
    const queue = useRef<Promise<unknown>>(Promise.resolve());

    function save(work: () => Promise<unknown>, { show, message }: { show?: () => void; message?: string } = {}) {
        start(async () => {
            show?.();
            const turn = queue.current.then(work);
            queue.current = turn.catch(() => undefined);
            try {
                await turn;
                if (message) toast.success(message);
            } catch (failure) {
                toast.error(serverText(toApiError(failure).message));
            }
            startTransition(() => router.refresh());
        });
    }

    return { save, saving };
}
