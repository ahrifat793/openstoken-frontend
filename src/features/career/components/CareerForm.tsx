'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { Button, Card, CardHeader, SelectField, Swap, TagField, TextField } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { INTERESTS } from '@/lib/options';
import { startAnalysis } from '../mutations';
import type { CareerInput } from '../types';

// Saved in English, like all ready answers
const LEVELS = Array.from({ length: 12 }, (_, index) => `Semester ${index + 1}`);
const SUBJECTS = ['Programming', 'Mathematics', 'Statistics', 'Database', 'Networking', 'English', 'Management'];

/** Students add their own skills to the list, so only the first ones are shown and the rest is found by typing */
const SHOWN_SKILLS = 20;

const REQUIRED = ['academic_level', 'interests', 'favorite_subjects', 'skills'] as const;

export function CareerForm({ start, skills }: { start: CareerInput; skills: string[] }) {
    const router = useRouter();
    const { ai, career, settings } = useText();
    const text = career.form;
    const serverText = useServerText();
    const [form, setForm] = useState<CareerInput>(() => ({
        academic_level: start.academic_level,
        interests: start.interests,
        favorite_subjects: start.favorite_subjects,
        skills: start.skills,
        career_goal: start.career_goal,
    }));
    const [missing, setMissing] = useState<(typeof REQUIRED)[number][]>([]);
    // The form stays filled in, so after a problem nothing has to be written again
    const job = useAiJob('career', (id) => router.push(`/app/career?analysis=${id}`));

    function submit(event: FormEvent) {
        event.preventDefault();
        const empty = REQUIRED.filter((field) => !form[field].length);
        setMissing(empty);
        if (empty[0]) return document.getElementById(empty[0])?.focus();
        void job.start(() => startAnalysis(form));
    }

    /** The problem of a field, from here or from the server */
    function problemOf(field: keyof CareerInput) {
        if (!form[field]?.length && missing.some((name) => name === field)) return field === 'academic_level' ? text.levelRequired : text.pickOne;
        const message = job.error?.of(field);
        return message && serverText(message);
    }

    function tagField(field: 'interests' | 'favorite_subjects' | 'skills', options: string[], suggestions?: string[]) {
        return (
            <TagField
                id={field}
                label={text[field]}
                options={options}
                suggestions={suggestions}
                labelOf={serverText}
                value={form[field]}
                onChange={(value) => setForm({ ...form, [field]: value })}
                error={problemOf(field)}
            />
        );
    }

    return (
        <Swap id={job.busy ? 'working' : 'form'}>
            {job.busy ? (
                <Card className="grid min-h-[22rem] place-content-center gap-4 p-6 text-center">
                    <h2 className="m-0 text-h3 font-semibold text-os-text">{text.working}</h2>
                    <AiJobStatus busy label={text.comparing} />
                </Card>
            ) : (
                <form noValidate onSubmit={submit}>
                    <Card>
                        <CardHeader title={text.title} sub={text.subtitle} />
                        <div className="grid gap-6 p-4 sm:p-5 md:grid-cols-2">
                            <SelectField
                                id="academic_level"
                                label={text.level}
                                value={form.academic_level}
                                error={problemOf('academic_level')}
                                onChange={(event) => setForm({ ...form, academic_level: event.target.value })}
                            >
                                <option value="" disabled>
                                    {settings.student.choose}
                                </option>
                                {LEVELS.map((level) => (
                                    <option key={level} value={level}>
                                        {serverText(level)}
                                    </option>
                                ))}
                            </SelectField>
                            <TextField
                                id="career_goal"
                                label={text.goal}
                                placeholder={text.goalHint}
                                maxLength={255}
                                value={form.career_goal ?? ''}
                                error={problemOf('career_goal')}
                                onChange={(event) => setForm({ ...form, career_goal: event.target.value })}
                            />
                            {tagField('interests', INTERESTS)}
                            {tagField('favorite_subjects', SUBJECTS)}
                            <div className="md:col-span-2">{tagField('skills', skills.slice(0, SHOWN_SKILLS), skills)}</div>
                        </div>
                        <div className="grid justify-items-start gap-4 border-t border-os-border px-4 py-4 sm:px-5">
                            <AiJobStatus busy={false} error={job.error} label={text.comparing} className="w-full" />
                            <Button type="submit" className="max-sm:w-full">
                                {job.error?.canRetry ? ai.tryAgain : text.submit}
                            </Button>
                        </div>
                    </Card>
                </form>
            )}
        </Swap>
    );
}
