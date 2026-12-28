'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { AiNotice } from '@/components/common/AiNotice';
import { Button, Card, CardHeader, Pill, TextField } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { startInterview } from '../mutations';
import type { InterviewSummary } from '../types';

/** The same limit as in FastAPI */
const MAX_ROLE = 100;

export type InterviewListProps = {
    interviews: InterviewSummary[];
    /** The first role to practise for */
    careerGoal: string | null;
    userId: number;
    hasReadNotice: boolean;
};

export function InterviewList({ interviews, careerGoal, userId, hasReadNotice }: InterviewListProps) {
    const router = useRouter();
    const { ai, jobs } = useText();
    const text = jobs.interview;
    const lang = useLang();
    const serverText = useServerText();
    const [role, setRole] = useState((careerGoal ?? '').slice(0, MAX_ROLE));
    const [error, setError] = useState<string>();
    const job = useAiJob('interview_start', (id) => router.push(`/app/jobs/interviews/${id}`));

    function submit(event: FormEvent) {
        event.preventDefault();
        setError(role.trim() ? undefined : text.roleRequired);
        if (!role.trim()) return document.getElementById('interview-role')?.focus();
        void job.start(() => startInterview(role.trim()));
    }

    return (
        <div className="grid max-w-5xl gap-4 sm:gap-6">
            <AiNotice userId={userId} hasRead={hasReadNotice} />
            <form noValidate onSubmit={submit}>
                <Card>
                    <CardHeader title={text.new} sub={text.newHint} />
                    <div className="grid gap-5 p-4 sm:p-5">
                        <TextField
                            id="interview-role"
                            label={text.role}
                            placeholder={text.roleExample}
                            maxLength={MAX_ROLE}
                            value={role}
                            error={error}
                            onChange={(event) => setRole(event.target.value)}
                        />
                        <AiJobStatus busy={job.busy} error={job.error} label={text.preparing} />
                        <Button type="submit" loading={job.busy} loadingLabel={text.wait} className="sm:justify-self-start">
                            {job.error?.canRetry ? ai.tryAgain : text.begin}
                        </Button>
                    </div>
                </Card>
            </form>
            {interviews.length ? (
                <Card>
                    <CardHeader title={text.history} />
                    <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                        {interviews.map((interview) => (
                            <li key={interview.id}>
                                <Link
                                    href={`/app/jobs/interviews/${interview.id}`}
                                    className="flex items-center justify-between gap-4 px-4 py-3.5 transition hover:bg-os-elevated focus-visible:-outline-offset-2 sm:px-5"
                                >
                                    <span className="min-w-0 [overflow-wrap:anywhere]">
                                        <span className="block text-[15px] font-medium text-os-text">{serverText(interview.target_role)}</span>
                                        <span className="mt-0.5 block text-[13px] text-os-muted">
                                            {formatDate(lang, interview.started_at)} · {text.answered(interview.answered, interview.total_questions)}
                                        </span>
                                    </span>
                                    {interview.total_score === null ? (
                                        <Pill tone="brand">{text.continue}</Pill>
                                    ) : (
                                        <span className="shrink-0 text-[14px] text-os-muted tabular-nums">{Math.round(interview.total_score)} / 100</span>
                                    )}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Card>
            ) : (
                <p className="m-0 text-[15px] text-os-muted">{text.none}</p>
            )}
        </div>
    );
}
