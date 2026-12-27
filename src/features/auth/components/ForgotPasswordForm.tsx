'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthShell, AuthSwitch } from '@/components/layout/AuthShell';
import { Button, buttonClass, inlineLinkClass, PasswordField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { checkEmail, checkMatch, checkNewPassword } from '@/lib/validation';
import { forgotPassword, resendCode, resetPassword } from '../mutations';
import { OtpStep } from './OtpStep';

type Step = 'email' | 'code' | 'password' | 'done';

export function ForgotPasswordForm() {
    const { auth, validation, ui } = useText();
    const text = auth.forgot;
    const serverText = useServerText();
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [codeError, setCodeError] = useState<string>();
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string; confirmation?: string }>({});
    const [busy, setBusy] = useState(false);
    const address = email.trim();

    async function sendCode(event: FormEvent) {
        event.preventDefault();
        const problem = checkEmail(email);
        setErrors({ email: problem && validation[problem] });
        if (problem) return;
        setBusy(true);
        try {
            await forgotPassword(address);
            setCodeError(undefined);
            setStep('code');
        } catch (failure) {
            const error = toApiError(failure);
            setErrors({ email: serverText(error.of('email') ?? error.message) });
        }
        setBusy(false);
    }

    async function savePassword(event: FormEvent) {
        event.preventDefault();
        const problems = { password: checkNewPassword(password), confirmation: checkMatch(password, confirmation) };
        setErrors({
            password: problems.password && validation[problems.password],
            confirmation: problems.confirmation && validation[problems.confirmation],
        });
        if (problems.password || problems.confirmation) return;
        setBusy(true);
        try {
            await resetPassword(address, code, password);
            setStep('done');
        } catch (failure) {
            const error = toApiError(failure);
            if (error.status === 400) {
                // The server checks the code together with the password, so a wrong code goes back one step
                setCodeError(error.message);
                setStep('code');
            } else {
                setErrors({ password: serverText(error.of('new_password') ?? error.message) });
            }
        }
        setBusy(false);
    }

    const [title, subtitle] = {
        email: [text.title, text.subtitle],
        code: [text.codeTitle, text.codeSubtitle(address)],
        password: [text.newTitle, text.newSubtitle],
        done: [text.doneTitle, text.doneSubtitle],
    }[step] as [string, string];

    return (
        <AuthShell brand={text} step={step} title={title} subtitle={subtitle}>
            {step === 'email' ? (
                <>
                    <form noValidate onSubmit={sendCode} className="flex flex-col gap-4">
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
                        <Button type="submit" size="lg" loading={busy} loadingLabel={auth.sendingCode}>
                            {text.send}
                        </Button>
                    </form>
                    <AuthSwitch>
                        {text.remembered}{' '}
                        <Link href="/login" className={inlineLinkClass}>
                            {auth.signIn}
                        </Link>
                    </AuthSwitch>
                </>
            ) : step === 'code' ? (
                <OtpStep
                    submitLabel={text.continue}
                    initialError={codeError}
                    onSubmit={(entered) => {
                        setCode(entered);
                        setStep('password');
                    }}
                    onResend={() => resendCode(address, 'password_reset')}
                    onBack={() => setStep('email')}
                />
            ) : step === 'password' ? (
                <form noValidate onSubmit={savePassword} className="flex flex-col gap-4">
                    <PasswordField
                        id="password"
                        size="lg"
                        label={text.newPassword}
                        autoComplete="new-password"
                        hint={auth.passwordHint}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        error={errors.password}
                    />
                    <PasswordField
                        id="confirmation"
                        size="lg"
                        label={text.confirmPassword}
                        autoComplete="new-password"
                        value={confirmation}
                        onChange={(event) => setConfirmation(event.target.value)}
                        error={errors.confirmation}
                    />
                    <Button type="submit" size="lg" loading={busy} loadingLabel={ui.saving}>
                        {text.save}
                    </Button>
                </form>
            ) : (
                <Link href="/login" className={buttonClass('primary', 'lg')}>
                    {auth.goToSignIn}
                </Link>
            )}
        </AuthShell>
    );
}
