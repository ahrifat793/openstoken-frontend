import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { FirstProfile } from '@/features/settings/components/FirstProfile';
import { getStudentProfile } from '@/features/settings/queries';
import { getMenus, getProfile, getSkills } from '@/lib/server/queries';

export default async function AppLayout({ children }: { children: ReactNode }) {
    const [profile, menus, studentProfile] = await Promise.all([getProfile(), getMenus(), getStudentProfile()]);
    // The advice of the app is made from these answers, so a new student gives them first
    if (profile.role === 'student' && !studentProfile.is_filled) {
        return <FirstProfile name={profile.full_name} studentProfile={studentProfile} skills={await getSkills()} />;
    }
    const { full_name, email, photo_url } = profile;
    return (
        <AppShell user={{ full_name, email, photo_url }} menus={menus}>
            {children}
        </AppShell>
    );
}
