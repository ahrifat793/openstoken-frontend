'use client';

import { useEffect, useState } from 'react';
import { FormDialog, SelectField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { addCourse, updateCourse } from '../mutations';
import type { Course, Semester } from '../types';

const CREDITS = [1, 1.5, 2, 3, 4, 6];
const FIELDS = ['course_code', 'course_name', 'credit', 'marks', 'attendance'] as const;

type Form = Record<(typeof FIELDS)[number] | 'semester_id', string>;

const toForm = (course: Course | null, semesterId: number): Form => ({
    semester_id: String(course?.semester_id ?? semesterId),
    course_code: course?.course_code ?? '',
    course_name: course?.course_name ?? '',
    credit: String(course?.credit ?? 3),
    marks: String(course?.marks ?? ''),
    attendance: String(course?.attendance ?? ''),
});

/** Empty is fine: the result is not out yet */
const isPercent = (value: string) => !value.trim() || (/^\d{1,3}(\.\d{1,2})?$/.test(value.trim()) && Number(value) <= 100);
const toPercent = (value: string) => (value.trim() ? Number(value) : null);

/** Adds a course to a semester, or changes one when it gets a course */
export function CourseDialog({
    open,
    course,
    semesterId,
    semesters,
    onClose,
    onSaved,
}: {
    open: boolean;
    course: Course | null;
    /** The semester that is chosen first for a new course */
    semesterId: number;
    semesters: Semester[];
    onClose: () => void;
    onSaved: (course: Course, isNew: boolean) => void;
}) {
    const { academic, table } = useText();
    const text = academic.courseForm;
    const serverText = useServerText();
    const [form, setForm] = useState(() => toForm(null, semesterId));
    const [errors, setErrors] = useState<Partial<Form>>({});
    const [problem, setProblem] = useState<string>();
    const [busy, setBusy] = useState(false);
    const credits = course && !CREDITS.includes(course.credit) ? [course.credit, ...CREDITS] : CREDITS;

    useEffect(() => {
        if (!open) return;
        setForm(toForm(course, semesterId));
        setErrors({});
        setProblem(undefined);
    }, [open, course, semesterId]);

    const field = (name: keyof Form) => ({
        id: `course-${name}`,
        value: form[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value }),
    });

    async function submit() {
        const found = {
            course_code: form.course_code.trim() ? undefined : text.codeRequired,
            course_name: form.course_name.trim() ? undefined : text.nameRequired,
            marks: isPercent(form.marks) ? undefined : text.percentWrong,
            attendance: isPercent(form.attendance) ? undefined : text.percentWrong,
        };
        setErrors(found);
        setProblem(undefined);
        if (Object.values(found).some(Boolean)) return;
        const input = {
            course_code: form.course_code,
            course_name: form.course_name,
            credit: Number(form.credit),
            marks: toPercent(form.marks),
            attendance: toPercent(form.attendance),
        };
        const semester_id = Number(form.semester_id);
        setBusy(true);
        try {
            onSaved(course ? await updateCourse(course.id, { ...input, semester_id }) : await addCourse(semester_id, input), !course);
        } catch (failure) {
            const error = toApiError(failure);
            const names = FIELDS.filter((name) => error.of(name));
            if (names.length) setErrors(Object.fromEntries(names.map((name) => [name, serverText(error.of(name)!)])));
            // A 409 means that the semester already has a course with this code
            else if (error.status === 409) setErrors({ course_code: serverText(error.message) });
            else setProblem(serverText(error.message));
        }
        setBusy(false);
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={course ? text.editTitle : text.addTitle}
            description={text.hint}
            busy={busy}
            error={problem}
            submitLabel={course ? table.saveChanges : academic.addCourse}
            onSubmit={() => void submit()}
        >
            <TextField {...field('course_name')} label={text.name} data-autofocus maxLength={150} placeholder="Operating Systems" />
            <div className="grid grid-cols-2 gap-4">
                <TextField {...field('course_code')} label={text.code} maxLength={20} placeholder="CSE321" />
                <SelectField {...field('credit')} label={text.credit}>
                    {credits.map((credit) => (
                        <option key={credit}>{credit}</option>
                    ))}
                </SelectField>
                <TextField {...field('marks')} label={text.marks} inputMode="decimal" maxLength={6} />
                <TextField {...field('attendance')} label={text.attendance} inputMode="decimal" maxLength={6} />
            </div>
            <SelectField {...field('semester_id')} label={academic.semester}>
                {semesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                        {serverText(semester.name)}
                    </option>
                ))}
            </SelectField>
        </FormDialog>
    );
}
