'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthShell, AuthSwitch } from '@/components/layout/AuthShell';
import { Button, buttonClass, inlineLinkClass, PasswordField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { checkEmail, checkName, checkNewPassword } from '@/lib/validation';
import { register, resendCode, verifyEmail } from '../mutations';
import { OtpStep } from './OtpStep';

type Step = 'details' | 'code' | 'done';

export function RegisterForm() {
    const { auth, validation } = useText();
    const text = auth.register;
    const serverText = useServerText();
    const [step, setStep] = useState<Step>('details');
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [errors, setErrors] = useState<Partial<typeof form>>({});
    const [busy, setBusy] = useState(false);
    const email = form.email.trim();

    const field = (key: keyof typeof form) => ({
        id: key,
        size: 'lg' as const,
        value: form[key],
        error: errors[key],
        onChange: (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value }),
    });

    async function submit(event: FormEvent) {
        event.preventDefault();
        const problems = { name: checkName(form.name), email: checkEmail(form.email), password: checkNewPassword(form.password) };
        setErrors({
            name: problems.name && validation[problems.name],
            email: problems.email && validation[problems.email],
            password: problems.password && validation[problems.password],
        });
        if (problems.name || problems.email || problems.password) return;
        setBusy(true);
        try {
            await register(form.name.trim(), email, form.password);
            setStep('code');
        } catch (failure) {
            const error = toApiError(failure);
            const show = (name: string) => error.of(name) && serverText(error.of(name)!);
            const found = { name: show('full_name'), email: show('email'), password: show('password') };
            setErrors(found.name || found.email || found.password ? found : { email: serverText(error.message) });
        }
        setBusy(false);
    }

    const [title, subtitle] = {
        details: [text.title, text.subtitle],
        code: [text.codeTitle, text.codeSubtitle(email)],
        done: [text.doneTitle, text.doneSubtitle],
    }[step] as [string, string];

    return (
        <AuthShell brand={text} step={step} title={title} subtitle={subtitle}>
            {step === 'details' ? (
                <>
                    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                        <TextField {...field('name')} label={text.name} autoComplete="name" placeholder="Nusrat Jahan" />
                        <TextField {...field('email')} label={auth.email} type="email" autoComplete="email" placeholder="you@seu.edu.bd" />
                        <PasswordField {...field('password')} label={auth.password} autoComplete="new-password" hint={auth.passwordHint} />
                        <Button type="submit" size="lg" loading={busy} loadingLabel={auth.sendingCode}>
                            {text.title}
                        </Button>
                    </form>
                    <AuthSwitch>
                        {text.haveAccount}{' '}
                        <Link href="/login" className={inlineLinkClass}>
                            {auth.signIn}
                        </Link>
                    </AuthSwitch>
                </>
            ) : step === 'code' ? (
                <OtpStep
                    onSubmit={async (code) => {
                        await verifyEmail(email, code);
                        setStep('done');
                    }}
                    onResend={() => resendCode(email, 'email_verification')}
                    onBack={() => setStep('details')}
                />
            ) : (
                <Link href="/login" className={buttonClass('primary', 'lg')}>
                    {auth.goToSignIn}
                </Link>
            )}
        </AuthShell>
    );
}
