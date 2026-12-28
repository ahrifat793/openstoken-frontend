'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Alert, Button, Card, CardHeader, EmptyState, inlineLinkClass, Pill } from '@/components/ui';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { ApiError, toApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { createResume, uploadResume } from '../mutations';
import type { ResumeSummary } from '../types';
import { DownloadButton } from './DownloadButton';

// The same limit as in FastAPI, which also looks inside the file
const MAX_BYTES = 5 * 1024 * 1024;

export function ResumeList({ resumes }: { resumes: ResumeSummary[] }) {
    const text = useText().jobs.resumes;
    const lang = useLang();
    return resumes.length ? (
        <Card>
            <CardHeader title={text.title} sub={text.hint} />
            <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                {resumes.map((resume) => (
                    <li key={resume.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
                        <div className="min-w-0 flex-1 basis-52 [overflow-wrap:anywhere]">
                            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-medium text-os-text">
                                {resume.title}
                                <Pill tone={resume.is_completed ? 'success' : 'quiet'}>
                                    {resume.is_completed ? text.complete : `${resume.percent}%`}
                                </Pill>
                            </p>
                            <p className="m-0 mt-1 text-[13px] text-os-muted">
                                {resume.source === 'built' ? text.built : text.pdf} · {text.changed(formatDate(lang, resume.updated_at))}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <Link href={`/app/jobs/resumes/${resume.id}/score`} aria-label={text.scoreOf(resume.title)} className={inlineLinkClass}>
                                {resume.job_score === null ? text.getScore : text.score(Math.round(resume.job_score))}
                            </Link>
                            {resume.source === 'built' ? (
                                <Link href={`/app/jobs/resumes/${resume.id}`} aria-label={text.editOf(resume.title)} className={inlineLinkClass}>
                                    {text.edit}
                                </Link>
                            ) : null}
                            <DownloadButton id={resume.id} title={resume.title} />
                        </div>
                    </li>
                ))}
            </ul>
            <div className="border-t border-os-border px-4 py-4 sm:px-5">
                <NewResume />
            </div>
        </Card>
    ) : (
        <EmptyState title={text.empty} description={text.emptyHint}>
            <NewResume centered />
        </EmptyState>
    );
}

/** Make one here, or upload a PDF */
function NewResume({ centered = false }: { centered?: boolean }) {
    const router = useRouter();
    const text = useText().jobs.resumes;
    const serverText = useServerText();
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState<'make' | 'upload' | null>(null);
    const [error, setError] = useState<string>();

    async function make() {
        setError(undefined);
        setBusy('make');
        try {
            const resume = await createResume(text.firstTitle);
            // The button stays busy until the new page is here
            router.push(`/app/jobs/resumes/${resume.id}`);
        } catch (failure) {
            setError(toApiError(failure).message);
            setBusy(null);
        }
    }

    async function choose(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        // So that the same file can be chosen again
        event.target.value = '';
        if (!file) return;
        setError(undefined);
        setBusy('upload');
        try {
            if (!/\.pdf$/i.test(file.name)) throw new ApiError(415, 'Use a PDF file.');
            if (file.size > MAX_BYTES) throw new ApiError(413, 'The file is too big. The limit is 5 MB.');
            toast.success(text.uploaded((await uploadResume(file)).title));
            router.refresh();
        } catch (failure) {
            setError(toApiError(failure).message);
        }
        setBusy(null);
    }

    return (
        <div className={centered ? 'grid justify-items-center gap-3' : 'grid gap-3'}>
            <div className="flex flex-wrap gap-2.5">
                <Button loading={busy === 'make'} loadingLabel={text.making} disabled={busy !== null} onClick={make}>
                    {text.make}
                </Button>
                <Button
                    variant="secondary"
                    loading={busy === 'upload'}
                    loadingLabel={text.uploading}
                    disabled={busy !== null}
                    onClick={() => input.current?.click()}
                >
                    {text.upload}
                </Button>
            </div>
            <input ref={input} id="resume-file" type="file" accept=".pdf,application/pdf" aria-label={text.upload} onChange={choose} className="hidden" />
            {error ? <Alert tone="error">{serverText(error)}</Alert> : <p className="m-0 text-[13px] text-os-muted">{text.uploadHint}</p>}
        </div>
    );
}
