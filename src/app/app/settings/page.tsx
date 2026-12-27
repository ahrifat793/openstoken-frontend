import type { Metadata } from 'next';
import { AppPage } from '@/components/layout/AppShell';
import { SettingsTabs } from '@/features/settings/components/SettingsTabs';
import { getSettings, getStudentProfile } from '@/features/settings/queries';
import { readText } from '@/lib/server/preferences';
import { getDepartments, getProfile, getSkills } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).settings.title };
}

/** Everyone has this page, so there is no check of the menu */
export default async function SettingsPage() {
    const [text, profile, departments, studentProfile, skills, settings] = await Promise.all([
        readText(),
        getProfile(),
        getDepartments(),
        getStudentProfile(),
        getSkills(),
        getSettings(),
    ]);
    return (
        <AppPage title={text.settings.title} subtitle={text.settings.subtitle}>
            <SettingsTabs profile={profile} departments={departments} studentProfile={studentProfile} skills={skills} settings={settings} />
        </AppPage>
    );
}
