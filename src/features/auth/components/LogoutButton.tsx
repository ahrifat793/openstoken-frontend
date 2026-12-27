'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { logout } from '../mutations';

export function LogoutButton() {
    const text = useText().auth;
    const serverText = useServerText();
    const [busy, setBusy] = useState(false);

    async function signOut() {
        setBusy(true);
        try {
            await logout();
        } catch (failure) {
            const error = toApiError(failure);
            // With any answer of the server the cookies are gone. Without one the user is still signed in.
            if (error.status === 0) {
                toast.error(serverText(error.message));
                return setBusy(false);
            }
        }
        // A full load, so that no page of this user stays in the browser's memory
        window.location.assign('/login');
    }

    return (
        <Button variant="secondary" loading={busy} loadingLabel={text.signingOut} onClick={signOut}>
            {text.signOut}
        </Button>
    );
}
