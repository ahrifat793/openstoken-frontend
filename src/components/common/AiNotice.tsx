'use client';

import { useState } from 'react';
import { Alert, inlineLinkClass } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import { AI_NOTICE_COOKIE, savePreference } from '@/lib/preferences';
import { cn } from '@/lib/utils';

/** The first time a user meets the AI: what is sent to OpenAI. hasRead comes from hasReadAiNotice(). */
export function AiNotice({ userId, hasRead, className }: { userId: number; hasRead: boolean; className?: string }) {
    const text = useText().ai;
    const [open, setOpen] = useState(!hasRead);
    if (!open) return null;
    return (
        <Alert className={className}>
            <p className="m-0 font-medium">{text.notice}</p>
            <p className="m-0 mt-1 leading-relaxed">{text.noticeText}</p>
            <button
                type="button"
                className={inlineLinkClass}
                onClick={() => {
                    savePreference(AI_NOTICE_COOKIE, userId);
                    setOpen(false);
                }}
            >
                {text.understood}
            </button>
        </Alert>
    );
}

/** Always near something the AI has written */
export function AiWarning({ className }: { className?: string }) {
    return <p className={cn('m-0 text-[13px] text-os-muted', className)}>{useText().ai.warning}</p>;
}
