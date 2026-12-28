'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Alert, Button, Card, CardHeader, SaveBar, SelectField, TagField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { INTERESTS } from '@/lib/options';
import type { Skill } from '@/lib/types';
import { saveStudentProfile } from '../mutations';
import type { SkillLevel } from '@/lib/types';
import type { StudentProfile } from '../types';

// The same limits as in FastAPI
const YEARS = [1, 2, 3, 4, 5, 6];
const SEMESTERS = Array.from({ length: 12 }, (_, index) => index + 1);
const LEVELS: SkillLevel[] = ['beginner', 'intermediate', 'advanced'];

/** Students add their own skills to the list, so only the first ones are shown and the rest is found by typing */
const SHOWN_SKILLS = 20;

const toForm = (profile: StudentProfile) => ({
    year: String(profile.current_year ?? ''),
    semester: String(profile.current_semester ?? ''),
    skills: profile.skills,
    interests: profile.interests,
    goal: profile.career_goal ?? '',
});

type Errors = Partial<Record<'year' | 'semester' | 'skills' | 'interests' | 'goal', string>>;

export function StudentProfileForm({
    studentProfile,
    skills,
    isFirst = false,
}: {
    studentProfile: StudentProfile;
    skills: Skill[];
    /** Right after the first sign in: the app opens when the form is saved */
    isFirst?: boolean;
}) {
    const router = useRouter();
    const { settings, validation } = useText();
    const text = settings.student;
    const serverText = useServerText();
    const [saved, setSaved] = useState(() => toForm(studentProfile));
    const [form, setForm] = useState(saved);
    const [errors, setErrors] = useState<Errors>({});
    const [problem, setProblem] = useState<string>();
    const [saving, setSaving] = useState(false);
    const [opening, startOpening] = useTransition();
    const names = [...skills].sort((a, b) => a.id - b.id).map((skill) => skill.name);

    async function submit(event: FormEvent) {
        event.preventDefault();
        const found = {
            year: form.year ? undefined : validation.yearRequired,
            semester: form.semester ? undefined : validation.semesterRequired,
        };
        setErrors(found);
        setProblem(undefined);
        if (found.year || found.semester) return document.getElementById(found.year ? 'year' : 'semester')?.focus();
        setSaving(true);
        try {
            const result = toForm(
                await saveStudentProfile({
                    current_year: Number(form.year),
                    current_semester: Number(form.semester),
                    skills: form.skills,
                    interests: form.interests,
                    career_goal: form.goal.trim() || null,
                }),
            );
            setSaved(result);
            setForm(result);
            if (!isFirst) toast.success(text.saved);
            startOpening(() => router.refresh());
        } catch (failure) {
            const error = toApiError(failure);
            const of = (field: string) => {
                const message = error.of(field);
                return message && serverText(message);
            };
            const inFields: Errors = { skills: of('skills'), interests: of('interests'), goal: of('career_goal') };
            if (Object.values(inFields).some(Boolean)) setErrors(inFields);
            else setProblem(serverText(error.message));
        }
        setSaving(false);
    }

    return (
        <form noValidate onSubmit={submit}>
            <Card>
                <CardHeader title={text.title} sub={text.subtitle} />
                <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
                    <SelectField
                        id="year"
                        label={text.year}
                        value={form.year}
                        error={errors.year}
                        onChange={(event) => setForm({ ...form, year: event.target.value })}
                    >
                        <option value="" disabled>
                            {text.choose}
                        </option>
                        {YEARS.map((year) => (
                            <option key={year}>{year}</option>
                        ))}
                    </SelectField>
                    <SelectField
                        id="semester"
                        label={text.semester}
                        value={form.semester}
                        error={errors.semester}
                        onChange={(event) => setForm({ ...form, semester: event.target.value })}
                    >
                        <option value="" disabled>
                            {text.choose}
                        </option>
                        {SEMESTERS.map((semester) => (
                            <option key={semester}>{semester}</option>
                        ))}
                    </SelectField>
                    <div className="sm:col-span-2">
                        <TagField
                            id="skills"
                            label={text.skills}
                            options={names.slice(0, SHOWN_SKILLS)}
                            suggestions={names}
                            labelOf={serverText}
                            value={form.skills.map((skill) => skill.name)}
                            onChange={(chosen) =>
                                setForm({
                                    ...form,
                                    skills: chosen.map((name) => form.skills.find((skill) => skill.name === name) ?? { name, level: 'beginner' }),
                                })
                            }
                            error={errors.skills}
                        />
                    </div>
                    {form.skills.length ? (
                        <fieldset className="m-0 min-w-0 border-0 p-0 sm:col-span-2">
                            <legend className="mb-2 p-0 text-[13px] text-os-muted">{text.levelHint}</legend>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {form.skills.map((skill) => (
                                    <SelectField
                                        key={skill.name}
                                        id={`level-${skill.name}`}
                                        label={serverText(skill.name)}
                                        value={skill.level}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                skills: form.skills.map((other) =>
                                                    other === skill ? { ...other, level: event.target.value as SkillLevel } : other,
                                                ),
                                            })
                                        }
                                    >
                                        {LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {text.levels[level]}
                                            </option>
                                        ))}
                                    </SelectField>
                                ))}
                            </div>
                        </fieldset>
                    ) : null}
                    <div className="sm:col-span-2">
                        <TagField
                            id="interests"
                            label={text.interests}
                            options={INTERESTS}
                            labelOf={serverText}
                            value={form.interests}
                            onChange={(interests) => setForm({ ...form, interests })}
                            error={errors.interests}
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <TextField
                            id="goal"
                            label={text.goal}
                            placeholder={text.goalExample}
                            maxLength={255}
                            value={form.goal}
                            error={errors.goal}
                            onChange={(event) => setForm({ ...form, goal: event.target.value })}
                        />
                    </div>
                    {problem ? (
                        <Alert tone="error" className="sm:col-span-2">
                            {problem}
                        </Alert>
                    ) : null}
                    {isFirst ? (
                        <Button type="submit" size="lg" loading={saving || opening} className="sm:col-span-2">
                            {text.continue}
                        </Button>
                    ) : null}
                </div>
            </Card>
            {isFirst ? null : (
                <SaveBar
                    dirty={JSON.stringify(form) !== JSON.stringify(saved)}
                    saving={saving}
                    onDiscard={() => {
                        setForm(saved);
                        setErrors({});
                        setProblem(undefined);
                    }}
                />
            )}
        </form>
    );
}
