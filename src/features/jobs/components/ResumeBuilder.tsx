'use client';

import Link from 'next/link';
import type { ChangeEvent } from 'react';
import { toast } from 'sonner';
import { AppPage } from '@/components/layout/AppShell';
import { Alert, buttonClass, Card, CardHeader, inlineLinkClass, Pill, ProgressBar, TextareaField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Resume, ResumeContent } from '../types';
import { useResumeDraft } from '../useResumeDraft';
import { DownloadButton } from './DownloadButton';
import { ResumePreview } from './ResumePreview';

/** The same limits as in FastAPI */
const LINE = 255;
const TEXT = 3000;
const SECTIONS = [
    { key: 'summary', rows: 3 },
    { key: 'education', rows: 3 },
    { key: 'skills', rows: 2 },
    { key: 'projects', rows: 5 },
    { key: 'experience', rows: 4 },
] as const;

export function ResumeBuilder({ resume }: { resume: Resume }) {
    const { builder: text, score: scoreText } = useText().jobs;
    const serverText = useServerText();
    const { fields, change, status, problem, flush } = useResumeDraft(resume, { onCompleted: () => toast.success(text.completed) });
    const { title, ...content } = fields;
    const percent = percentOf(content);

    const field = (name: keyof typeof fields, maxLength: number) => ({
        id: `resume-${name}`,
        value: fields[name],
        maxLength,
        onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(name, event.target.value),
    });

    return (
        <AppPage
            title={text.title}
            subtitle={title.trim() || resume.title}
            actions={
                <>
                    <Link href={`/app/jobs/resumes/${resume.id}/score`} className={buttonClass('primary', 'sm')}>
                        {scoreText.title}
                    </Link>
                    <DownloadButton id={resume.id} title={title.trim() || resume.title} before={flush} />
                </>
            }
        >
            <Link href="/app/jobs?tab=resumes" className={inlineLinkClass}>
                ← {text.back}
            </Link>
            <div className="mt-4 grid gap-4 sm:gap-6 xl:grid-cols-2 xl:items-start">
                <Card>
                    <CardHeader title={text.details} sub={text.percent(percent)}>
                        <span role="status">
                            <Pill tone={status === 'failed' ? 'danger' : status === 'saved' ? 'success' : 'quiet'}>{text[status]}</Pill>
                        </span>
                    </CardHeader>
                    <ProgressBar value={percent} label={text.percentLabel} />
                    {status === 'failed' ? (
                        <Alert tone="error" className="m-4 mb-0 sm:m-5 sm:mb-0">
                            <p className="m-0">{serverText(problem ?? '')}</p>
                            <p className="m-0 mt-1">{text.failedHint}</p>
                            <button type="button" onClick={flush} className={inlineLinkClass}>
                                {text.tryNow}
                            </button>
                        </Alert>
                    ) : null}
                    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                        <div className="sm:col-span-2">
                            <TextField {...field('title', 150)} label={text.name} hint={text.nameHint} error={title.trim() ? undefined : text.nameRequired} />
                        </div>
                        <div className="border-t border-os-border-soft pt-4 sm:col-span-2">
                            <TextField {...field('name', LINE)} label={text.fullName} autoComplete="name" />
                        </div>
                        <TextField {...field('email', LINE)} label={text.email} type="email" autoComplete="email" />
                        <TextField {...field('phone', LINE)} label={text.phone} type="tel" autoComplete="tel" />
                        {SECTIONS.map(({ key, rows }) => (
                            <div key={key} className="sm:col-span-2">
                                <TextareaField {...field(key, TEXT)} label={text[key]} rows={rows} hint={text[`${key}Hint`]} />
                            </div>
                        ))}
                    </div>
                </Card>
                <div className="xl:sticky xl:top-22 xl:max-h-[calc(100dvh-7rem)] xl:overflow-y-auto">
                    <ResumePreview content={content} />
                </div>
            </div>
        </AppPage>
    );
}

/** Counted as in FastAPI, but at once and not after saving */
function percentOf(content: ResumeContent) {
    const parts = Object.values(content);
    return Math.round((100 * parts.filter((part) => part.trim()).length) / parts.length);
}
