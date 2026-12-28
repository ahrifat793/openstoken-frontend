'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useServerText } from '@/i18n/LanguageProvider';
import { api, toApiError } from '@/lib/api';

export function useLogout() {
    const serverText = useServerText();
    const [busy, setBusy] = useState(false);

    async function logout() {
        setBusy(true);
        try {
            await api.post('/api/auth/logout');
        } catch (failure) {
            const error = toApiError(failure);
            // With any answer of the server the cookies are gone. Without one the user is still signed in.
            if (error.status === 0) {
                toast.error(serverText(error.message));
                return setBusy(false);
            }
        }
        // An AI job of this user is not for the next one
        sessionStorage.clear();
        // A full load, so that no page of this user stays in the browser's memory
        window.location.assign('/login');
    }

    return { logout, busy };
}
