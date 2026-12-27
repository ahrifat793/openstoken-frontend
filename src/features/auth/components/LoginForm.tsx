'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthShell, AuthSwitch } from '@/components/layout/AuthShell';
import { Button, CheckboxField, inlineLinkClass, PasswordField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { checkEmail } from '@/lib/validation';
import { isEmailNotConfirmed, login, resendCode, verifyEmail } from '../mutations';
import { OtpStep } from './OtpStep';

export function LoginForm() {
    const { auth, validation } = useText();
    const text = auth.login;
    const serverText = useServerText();
    const [step, setStep] = useState<'form' | 'code'>('form');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [busy, setBusy] = useState(false);
    const address = email.trim();

    async function signIn() {
        await login(address, password, remember);
        // A full load, because the theme and language of the account may be other ones
        window.location.replace('/app');
    }

    async function submit(event: FormEvent) {
        event.preventDefault();
        const emailProblem = checkEmail(email);
        const found = {
            email: emailProblem && validation[emailProblem],
            password: password ? undefined : validation.passwordRequired,
        };
        setErrors(found);
        if (found.email || found.password) return;
        setBusy(true);
        try {
            await signIn();
            // Stays busy until the next page is here
            return;
        } catch (failure) {
            if (isEmailNotConfirmed(failure)) {
                // The first code may be old. The server sends no second one within a minute.
                await resendCode(address, 'email_verification').catch(() => undefined);
                setStep('code');
            } else {
                const error = toApiError(failure);
                const inEmail = error.of('email');
                setErrors(inEmail ? { email: serverText(inEmail) } : { password: serverText(error.message) });
            }
        }
        setBusy(false);
    }

    return (
        <AuthShell
            brand={text}
            step={step}
            title={step === 'form' ? auth.signIn : text.confirmTitle}
            subtitle={step === 'form' ? text.subtitle : text.confirmSubtitle(address)}
        >
            {step === 'form' ? (
                <>
                    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                        <TextField
                            id="email"
                            size="lg"
                            label={auth.email}
                            type="email"
                            autoComplete="email"
                            placeholder="you@seu.edu.bd"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            error={errors.email}
                        />
                        <PasswordField
                            id="password"
                            size="lg"
                            label={auth.password}
                            autoComplete="current-password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            error={errors.password}
                            labelAction={
                                <Link href="/forgot-password" className={`${inlineLinkClass} text-[11px]`}>
                                    {text.forgot}
                                </Link>
                            }
                        />
                        <CheckboxField label={text.remember} checked={remember} onChange={setRemember} />
                        <Button type="submit" size="lg" loading={busy} loadingLabel={text.signingIn}>
                            {auth.signIn}
                        </Button>
                    </form>
                    <AuthSwitch>
                        {text.noAccount}{' '}
                        <Link href="/register" className={inlineLinkClass}>
                            {text.createAccount}
                        </Link>
                    </AuthSwitch>
                </>
            ) : (
                <OtpStep
                    onSubmit={async (code) => {
                        await verifyEmail(address, code);
                        await signIn();
                    }}
                    onResend={() => resendCode(address, 'email_verification')}
                    onBack={() => setStep('form')}
                />
            )}
        </AuthShell>
    );
}
