'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { AiNotice, AiWarning } from '@/components/common/AiNotice';
import { AppPage } from '@/components/layout/AppShell';
import { Button, buttonClass, Card, CardHeader, eyebrowClass, inlineLinkClass, ProgressBar } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useText } from '@/i18n/LanguageProvider';
import { startScore } from '../mutations';
import { readFeedback } from '../readFeedback';
import type { Resume } from '../types';

/** What the AI thinks of a resume, made here or uploaded */
export function ResumeScore({ resume, userId, hasReadNotice }: { resume: Resume; userId: number; hasReadNotice: boolean }) {
    const { ai, jobs } = useText();
    const text = jobs.score;
    const job = useAiJob(`resume_score_${resume.id}`, () => toast.success(text.ready));
    const hasScore = resume.job_score !== null;
    const feedback = resume.score_feedback;
    const parts = feedback && readFeedback(feedback);

    return (
        <AppPage title={text.title} subtitle={resume.title}>
            <Link href="/app/jobs?tab=resumes" className={inlineLinkClass}>
                ← {jobs.builder.back}
            </Link>
            <div className="mt-4 grid max-w-5xl gap-4 [overflow-wrap:anywhere] sm:gap-6">
                <AiNotice userId={userId} hasRead={hasReadNotice} />
                <Card>
                    <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2 md:gap-10">
                        <div className="grid content-start justify-items-start gap-5">
                            <div>
                                <p className={eyebrowClass}>{text.title}</p>
                                <p className="m-0 mt-2 font-display text-[64px] leading-none font-semibold tracking-[-0.045em] text-os-text">
                                    {hasScore ? Math.round(resume.job_score!) : '–'}
                                    <span className="text-[22px] text-os-muted"> / 100</span>
                                </p>
                            </div>
                            <p className="m-0 text-[14px] leading-relaxed text-os-muted">
                                {!hasScore ? text.hint : resume.source === 'built' ? text.againBuilt : text.againUploaded}
                            </p>
                            <AiJobStatus busy={job.busy} error={job.error} label={text.reading} />
                            <div className="flex flex-wrap gap-2.5">
                                <Button loading={job.busy} loadingLabel={text.wait} onClick={() => job.start(() => startScore(resume.id))}>
                                    {job.error?.canRetry ? ai.tryAgain : hasScore ? text.again : text.get}
                                </Button>
                                {resume.source === 'built' ? (
                                    <Link href={`/app/jobs/resumes/${resume.id}`} className={buttonClass('secondary')}>
                                        {jobs.builder.title}
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                        {parts ? (
                            <dl className="m-0 grid content-start gap-5 md:border-l md:border-os-border md:pl-10">
                                {parts.parts.map(({ name, score, max }) => (
                                    <div key={name}>
                                        <div className="mb-2 flex justify-between gap-3 text-[14px]">
                                            <dt className="text-os-text">{text.parts[name]}</dt>
                                            <dd className="m-0 text-os-muted tabular-nums">
                                                {score} / {max}
                                            </dd>
                                        </div>
                                        <ProgressBar value={(100 * score) / max} label={text.parts[name]} />
                                    </div>
                                ))}
                            </dl>
                        ) : null}
                    </div>
                </Card>
                {parts ? (
                    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-start">
                        <Notes title={text.improve} items={parts.improve} />
                        <Notes title={text.good} items={parts.good} />
                    </div>
                ) : feedback ? (
                    <Card className="p-5 text-[15px] leading-relaxed whitespace-pre-line text-os-text-soft sm:p-6">{feedback}</Card>
                ) : null}
                {feedback ? <AiWarning /> : null}
            </div>
        </AppPage>
    );
}

function Notes({ title, items }: { title: string; items: string[] }) {
    return (
        <Card>
            <CardHeader title={title} />
            <ol className="m-0 list-none divide-y divide-os-border-soft p-0">
                {items.map((item, index) => (
                    <li key={index} className="flex gap-4 px-4 py-3.5 text-[15px] leading-relaxed text-os-text-soft sm:px-5">
                        <span className="font-mono text-[14px] text-os-brand">{index + 1}</span>
                        <span className="min-w-0 whitespace-pre-line">{item}</span>
                    </li>
                ))}
            </ol>
        </Card>
    );
}
