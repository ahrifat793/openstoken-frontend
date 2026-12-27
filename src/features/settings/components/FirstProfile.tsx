'use client';

import { LanguageToggle, ThemeToggle } from '@/components/layout/Toggles';
import { Brand } from '@/components/layout/Brand';
import { Button } from '@/components/ui';
import { useLogout } from '@/hooks/useLogout';
import { useText } from '@/i18n/LanguageProvider';
import type { Skill } from '@/lib/types';
import type { StudentProfile } from '../types';
import { StudentProfileForm } from './StudentProfileForm';

/** In place of the app until a new student has told about the studies */
export function FirstProfile({ name, studentProfile, skills }: { name: string; studentProfile: StudentProfile; skills: Skill[] }) {
    const { settings, auth } = useText();
    const { logout, busy } = useLogout();
    return (
        <div className="min-h-svh bg-os-bg text-os-text">
            <header className="flex h-16 items-center justify-between gap-3 border-b border-os-border px-4 sm:px-6">
                <Brand className="max-sm:sr-only" />
                <div className="flex shrink-0 items-center gap-2">
                    <LanguageToggle inAccount />
                    <ThemeToggle inAccount />
                    <Button variant="secondary" size="sm" loading={busy} loadingLabel={auth.signingOut} onClick={logout}>
                        {auth.signOut}
                    </Button>
                </div>
            </header>
            <main className="mx-auto max-w-3xl animate-page-in px-4 py-8 sm:px-6 sm:py-12">
                <h1 className="m-0 text-h2 font-semibold">{settings.first.title(name)}</h1>
                <p className="m-0 mt-3 mb-8 max-w-xl text-lede text-os-muted">{settings.first.text}</p>
                <StudentProfileForm isFirst studentProfile={studentProfile} skills={skills} />
            </main>
        </div>
    );
}
