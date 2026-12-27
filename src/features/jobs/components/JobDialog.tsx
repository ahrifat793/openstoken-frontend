'use client';

import { useEffect, useState } from 'react';
import { ChoiceGroup, FormDialog, TextareaField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { checkLink } from '@/lib/validation';
import { createJob, updateJob } from '../mutations';
import type { Job, JobType } from '../types';

const EMPTY = { title: '', company: '', type: 'job' as JobType, description: '', apply_url: '', deadline: '' };
type TextName = Exclude<keyof typeof EMPTY, 'type'>;

const toForm = (job: Job) => ({ ...job, description: job.description ?? '' });

/** Adds a job or internship, or changes one when it gets a job */
export function JobDialog({
    open,
    job,
    onClose,
    onSaved,
}: {
    open: boolean;
    job: Job | null;
    onClose: () => void;
    onSaved: (job: Job, isNew: boolean) => void;
}) {
    const { jobs, table, validation } = useText();
    const text = jobs.manage;
    const serverText = useServerText();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState<Partial<Record<TextName, string>>>({});
    const [problem, setProblem] = useState<string>();
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(job ? toForm(job) : EMPTY);
        setErrors({});
        setProblem(undefined);
    }, [open, job]);

    const field = (name: TextName) => ({
        id: `job-${name}`,
        value: form[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value }),
    });

    async function submit() {
        const badLink = checkLink(form.apply_url);
        const found = {
            title: form.title.trim() ? undefined : text.titleRequired,
            company: form.company.trim() ? undefined : text.companyRequired,
            deadline: form.deadline ? undefined : text.deadlineRequired,
            apply_url: badLink && validation[badLink],
        };
        setErrors(found);
        setProblem(undefined);
        if (Object.values(found).some(Boolean)) return;
        const { title, company, type, description, apply_url, deadline } = form;
        const input = { title, company, type, description, apply_url, deadline };
        setBusy(true);
        try {
            onSaved(job ? await updateJob(job.id, input) : await createJob(input), !job);
        } catch (failure) {
            const error = toApiError(failure);
            const names = (['title', 'company', 'description', 'apply_url', 'deadline'] as const).filter((name) => error.of(name));
            if (names.length) setErrors(Object.fromEntries(names.map((name) => [name, serverText(error.of(name)!)])));
            // A 422 without a field means that the last date has passed
            else if (error.status === 422) setErrors({ deadline: serverText(error.message) });
            else setProblem(serverText(error.message));
        }
        setBusy(false);
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={job ? text.editTitle : text.addTitle}
            description={text.formHint}
            busy={busy}
            error={problem}
            submitLabel={job ? table.saveChanges : text.add}
            onSubmit={() => void submit()}
        >
            <ChoiceGroup
                legend={jobs.type}
                name="job-type"
                options={[
                    ['job', jobs.types.job],
                    ['internship', jobs.types.internship],
                ]}
                value={form.type}
                onChange={(type) => setForm({ ...form, type })}
            />
            <TextField {...field('title')} label={text.name} data-autofocus maxLength={150} placeholder="Software Engineer" />
            <TextField {...field('company')} label={text.company} maxLength={150} />
            <TextField {...field('deadline')} label={text.deadline} type="date" max="9999-12-31" />
            <TextField {...field('apply_url')} label={text.link} type="url" maxLength={1000} placeholder="https://" hint={text.linkHint} />
            <TextareaField {...field('description')} label={text.description} rows={4} maxLength={5000} hint={text.descriptionHint} />
        </FormDialog>
    );
}
