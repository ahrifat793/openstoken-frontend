'use client';

import { useState } from 'react';
import { AiNotice } from '@/components/common/AiNotice';
import { AppPage } from '@/components/layout/AppShell';
import { useText } from '@/i18n/LanguageProvider';
import type { CareerAnalysis, CareerInput, CareerSummary } from '../types';
import { CareerForm } from './CareerForm';
import { CareerHistory } from './CareerHistory';
import { CareerResult } from './CareerResult';

/** The open result is in the address as ?analysis=12. Without one it is the form, filled in from the profile. */
export function Career({
    userId,
    hasReadNotice,
    analysis,
    analyses,
    fromProfile,
    skills,
    canOpenMentor,
}: {
    userId: number;
    hasReadNotice: boolean;
    analysis?: CareerAnalysis;
    analyses: CareerSummary[];
    fromProfile: CareerInput;
    skills: string[];
    canOpenMentor: boolean;
}) {
    const text = useText().career;
    const [editing, setEditing] = useState(false);

    return (
        <AppPage title={text.title} subtitle={text.subtitle}>
            <div className="grid max-w-5xl gap-4 sm:gap-6">
                <AiNotice userId={userId} hasRead={hasReadNotice} />
                {analysis && !editing ? (
                    <CareerResult analysis={analysis} canOpenMentor={canOpenMentor} onEdit={() => setEditing(true)} />
                ) : (
                    <CareerForm start={analysis ?? fromProfile} skills={skills} />
                )}
                <CareerHistory analyses={analyses} openId={analysis?.id} />
            </div>
        </AppPage>
    );
}
