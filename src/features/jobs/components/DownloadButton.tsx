'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { downloadResume } from '../mutations';

export function DownloadButton({ id, title, before }: { id: number; title: string; /** Must give true, or nothing is downloaded */ before?: () => Promise<boolean> }) {
    const text = useText().jobs.resumes;
    const serverText = useServerText();
    const [busy, setBusy] = useState(false);

    async function download() {
        setBusy(true);
        try {
            if (!before || (await before())) await downloadResume(id, title);
        } catch (failure) {
            toast.error(serverText(toApiError(failure).message));
        }
        setBusy(false);
    }

    return (
        <Button variant="secondary" size="sm" loading={busy} loadingLabel={text.downloading} aria-label={text.downloadOf(title)} onClick={download}>
            {text.download}
        </Button>
    );
}
