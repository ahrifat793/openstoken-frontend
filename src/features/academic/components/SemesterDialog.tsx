'use client';

import { useEffect, useState } from 'react';
import { FormDialog, SelectField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { createSemester, updateSemester } from '../mutations';
import type { Semester } from '../types';

const NUMBERS = Array.from({ length: 12 }, (_, index) => index + 1);

/** The name FastAPI also gives. It is the only semester name that is translated. */
const defaultName = (number: number | string) => `Semester ${number}`;

/** Adds a semester, or changes one when it gets a semester */
export function SemesterDialog({
    open,
    semester,
    semesters,
    onClose,
    onSaved,
}: {
    open: boolean;
    semester: Semester | null;
    /** All semesters of the student */
    semesters: Semester[];
    onClose: () => void;
    onSaved: (semester: Semester, isNew: boolean) => void;
}) {
    const { academic, table } = useText();
    const text = academic.semesterForm;
    const serverText = useServerText();
    const [form, setForm] = useState({ number: '1', name: '' });
    const [errors, setErrors] = useState<{ number?: string; name?: string }>({});
    const [problem, setProblem] = useState<string>();
    const [busy, setBusy] = useState(false);
    const taken = semesters.filter((other) => other.id !== semester?.id).map((other) => other.semester_no);

    useEffect(() => {
        if (!open) return;
        if (semester) {
            const { semester_no, name } = semester;
            setForm({ number: String(semester_no), name: name === defaultName(semester_no) ? '' : name });
        } else {
            const last = Math.max(0, ...taken);
            const next = NUMBERS.find((number) => number > last) ?? NUMBERS.find((number) => !taken.includes(number));
            setForm({ number: String(next ?? 1), name: '' });
        }
        setErrors({});
        setProblem(undefined);
        // Only when it opens: new data from the server must not empty the form
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, semester]);

    async function submit() {
        setErrors({});
        setProblem(undefined);
        const input = { semester_no: Number(form.number), name: form.name.trim() || defaultName(form.number) };
        setBusy(true);
        try {
            onSaved(semester ? await updateSemester(semester.id, input) : await createSemester(input), !semester);
        } catch (failure) {
            const error = toApiError(failure);
            const inName = error.of('name');
            // A 409 means that this semester is there already
            const inNumber = error.of('semester_no') ?? (error.status === 409 ? error.message : undefined);
            if (inName || inNumber) setErrors({ name: inName && serverText(inName), number: inNumber && serverText(inNumber) });
            else setProblem(serverText(error.message));
        }
        setBusy(false);
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={semester ? text.editTitle : text.addTitle}
            description={text.hint}
            size="sm"
            busy={busy}
            error={problem}
            submitLabel={semester ? table.saveChanges : academic.addSemester}
            onSubmit={() => void submit()}
        >
            <SelectField
                id="semester-number"
                label={academic.semester}
                data-autofocus
                value={form.number}
                error={errors.number}
                onChange={(event) => setForm({ ...form, number: event.target.value })}
            >
                {NUMBERS.map((number) => (
                    <option key={number} value={number} disabled={taken.includes(number)}>
                        {serverText(defaultName(number))}
                    </option>
                ))}
            </SelectField>
            <TextField
                id="semester-name"
                label={text.name}
                maxLength={50}
                placeholder="Spring 2026"
                hint={text.nameHint}
                value={form.name}
                error={errors.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
        </FormDialog>
    );
}
