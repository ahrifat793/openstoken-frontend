'use client';

import { Alert, Thinking } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { ApiError } from '@/lib/api';

/** What a work of useAiJob is doing: the AI is still at it, or why it failed */
export function AiJobStatus({ busy, error, label, className }: { busy: boolean; error?: ApiError; label: string; className?: string }) {
    const text = useText().ai;
    const serverText = useServerText();
    if (busy) {
        return (
            <div className={className}>
                <Thinking label={label} />
                <p className="m-0 mt-1.5 text-[13px] text-os-muted">{text.takesTime}</p>
            </div>
        );
    }
    if (!error) return null;
    return (
        <Alert tone="error" className={className}>
            {serverText(error.message)}
        </Alert>
    );
}
