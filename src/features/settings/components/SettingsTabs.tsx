'use client';

import { Tabs } from '@/components/ui';
import { useTabParam } from '@/hooks/useTabParam';
import { useText } from '@/i18n/LanguageProvider';
import type { Department, Profile, Settings, Skill } from '@/lib/types';
import type { StudentProfile } from '../types';
import { Preferences } from './Preferences';
import { ProfileForm } from './ProfileForm';
import { ProfileSummary } from './ProfileSummary';
import { Security } from './Security';
import { StudentProfileForm } from './StudentProfileForm';

export function SettingsTabs({
    profile,
    departments,
    studentProfile,
    skills,
    settings,
}: {
    profile: Profile;
    departments: Department[];
    studentProfile: StudentProfile;
    skills: Skill[];
    settings: Settings;
}) {
    const text = useText().settings;
    const [tab, setTab] = useTabParam('profile');
    return (
        <div className="max-w-4xl">
            <Tabs
                label={text.title}
                value={tab}
                onChange={setTab}
                tabs={[
                    {
                        id: 'profile',
                        label: text.profile.tab,
                        content: (
                            <div className="grid gap-4">
                                <ProfileForm profile={profile} departments={departments} />
                                <ProfileSummary profile={profile} />
                            </div>
                        ),
                    },
                    { id: 'student', label: text.student.tab, content: <StudentProfileForm studentProfile={studentProfile} skills={skills} /> },
                    { id: 'preferences', label: text.preferences.tab, content: <Preferences settings={settings} /> },
                    { id: 'security', label: text.security.tab, content: <Security /> },
                ]}
            />
        </div>
    );
}
