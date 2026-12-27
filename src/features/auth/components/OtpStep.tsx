'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button, inlineLinkClass, OTP_LENGTH, OtpInput } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';

// The server does not send a new code before a minute has passed
const RESEND_SECONDS = 60;

type Props = {
    submitLabel?: string;
    /** A message of the server */
    initialError?: string;
    onSubmit: (code: string) => Promise<void> | void;
    onResend: () => Promise<unknown>;
    onBack: () => void;
};

/** The code step of registration, sign in and password reset */
export function OtpStep({ submitLabel, initialError, onSubmit, onResend, onBack }: Props) {
    const text = useText().auth.otp;
    const serverText = useServerText();
    const [code, setCode] = useState('');
    const [error, setError] = useState(initialError);
    const [busy, setBusy] = useState(false);
    const [seconds, setSeconds] = useState(RESEND_SECONDS);

    useEffect(() => {
        if (seconds === 0) return;
        const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
        return () => clearTimeout(timer);
    }, [seconds]);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setError(undefined);
        setBusy(true);
        try {
            await onSubmit(code);
        } catch (failure) {
            setError(toApiError(failure).message);
            setCode('');
        }
        setBusy(false);
    }

    async function resend() {
        setSeconds(RESEND_SECONDS);
        try {
            await onResend();
            toast.success(text.sent);
        } catch (failure) {
            setSeconds(0);
            toast.error(serverText(toApiError(failure).message));
        }
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
            <OtpInput
                autoFocus
                value={code}
                error={error && serverText(error)}
                onChange={(next) => {
                    setCode(next);
                    setError(undefined);
                }}
            />
            <Button
                type="submit"
                size="lg"
                loading={busy}
                loadingLabel={text.checking}
                disabled={code.length !== OTP_LENGTH || code.includes(' ')}
            >
                {submitLabel ?? text.verify}
            </Button>
            <div className="flex items-center justify-between gap-3">
                <button type="button" onClick={onBack} className={inlineLinkClass}>
                    {text.changeEmail}
                </button>
                <button type="button" disabled={seconds > 0} onClick={() => void resend()} className={inlineLinkClass}>
                    {seconds > 0 ? text.resendIn(seconds) : text.resend}
                </button>
            </div>
        </form>
    );
}
