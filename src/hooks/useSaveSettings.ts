'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useServerText } from '@/i18n/LanguageProvider';
import { api, toApiError } from '@/lib/api';
import type { Settings } from '@/lib/types';

/** Saves a setting in the account, so it is there again after the next sign in. False when it failed. */
export function useSaveSettings() {
    const serverText = useServerText();
    const [saving, setSaving] = useState(false);

    async function save(change: Partial<Settings>) {
        setSaving(true);
        try {
            await api.patch('/api/settings/preferences', change);
            return true;
        } catch (failure) {
            toast.error(serverText(toApiError(failure).message));
            return false;
        } finally {
            setSaving(false);
        }
    }

    return { save, saving };
}
