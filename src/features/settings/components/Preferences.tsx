'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { useChangeLanguage } from '@/components/layout/Toggles';
import { Card, CardHeader, ChoiceGroup, Switch } from '@/components/ui';
import { useSaveSettings } from '@/hooks/useSaveSettings';
import { useLang, useText } from '@/i18n/LanguageProvider';
import type { Settings } from '@/lib/types';

/** Each change is saved at once */
export function Preferences({ settings }: { settings: Settings }) {
    const router = useRouter();
    const text = useText().settings.preferences;
    const { theme, setTheme } = useTheme();
    const lang = useLang();
    const { save, saving } = useSaveSettings();
    const language = useChangeLanguage();
    const [emails, setEmails] = useState(settings.email_notification);

    async function changeTheme(isDark: boolean) {
        setTheme(isDark ? 'dark' : 'light');
        if (!(await save({ dark_mode: isDark }))) setTheme(isDark ? 'light' : 'dark');
    }

    async function changeEmails(isOn: boolean) {
        setEmails(isOn);
        if (await save({ email_notification: isOn })) router.refresh();
        else setEmails(!isOn);
    }

    return (
        <Card>
            <CardHeader title={text.title} sub={text.subtitle} />
            <div className="grid gap-4 p-4 sm:p-5">
                <div className="divide-y divide-os-border-soft">
                    <Switch label={text.darkMode} checked={theme === 'dark'} disabled={saving} onChange={changeTheme} />
                    <Switch label={text.emails} hint={text.emailsHint} checked={emails} disabled={saving} onChange={changeEmails} />
                </div>
                <div aria-busy={language.changing || undefined} className="aria-busy:pointer-events-none aria-busy:opacity-60">
                    <ChoiceGroup
                        legend={text.language}
                        name="language"
                        options={[
                            ['en', 'English'],
                            ['bn', 'বাংলা'],
                        ]}
                        value={lang}
                        onChange={(next) => language.change(next, true)}
                        className="max-w-sm grid-cols-2"
                    />
                </div>
            </div>
        </Card>
    );
}
