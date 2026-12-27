'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button, Card, CardHeader, PasswordField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { checkMatch, checkNewPassword } from '@/lib/validation';
import { changePassword } from '../mutations';

const EMPTY = { current: '', next: '', confirmation: '' };

export function Security() {
    const { settings, validation, auth } = useText();
    const text = settings.security;
    const serverText = useServerText();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});
    const [busy, setBusy] = useState(false);

    const field = (key: keyof typeof EMPTY) => ({
        id: key,
        value: form[key],
        error: errors[key],
        onChange: (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value }),
    });

    async function submit(event: FormEvent) {
        event.preventDefault();
        const next = checkNewPassword(form.next);
        const confirmation = checkMatch(form.next, form.confirmation);
        const found = {
            current: form.current ? undefined : text.currentRequired,
            next: next && validation[next],
            confirmation: confirmation && validation[confirmation],
        };
        setErrors(found);
        if (Object.values(found).some(Boolean)) return;
        setBusy(true);
        try {
            await changePassword(form.current, form.next);
            setForm(EMPTY);
            toast.success(text.saved);
        } catch (failure) {
            const error = toApiError(failure);
            const inNext = error.of('new_password');
            setErrors(inNext ? { next: serverText(inNext) } : { current: serverText(error.message) });
        }
        setBusy(false);
    }

    return (
        <Card>
            <CardHeader title={text.title} sub={text.subtitle} />
            <form noValidate onSubmit={submit} className="grid max-w-md gap-4 p-4 sm:p-5">
                <PasswordField {...field('current')} label={text.current} autoComplete="current-password" />
                <PasswordField {...field('next')} label={auth.forgot.newPassword} autoComplete="new-password" hint={auth.passwordHint} />
                <PasswordField {...field('confirmation')} label={auth.forgot.confirmPassword} autoComplete="new-password" />
                <Button type="submit" loading={busy} className="justify-self-start">
                    {text.save}
                </Button>
            </form>
        </Card>
    );
}
