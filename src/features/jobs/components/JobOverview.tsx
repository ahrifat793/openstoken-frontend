'use client';

import { Check } from 'lucide-react';
import { TaskList } from '@/components/common/TaskList';
import { Button, Card, CardHeader, eyebrowClass, inlineLinkClass, ProgressBar } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { JobPreparation } from '../types';
import { JobList } from './JobList';

export function JobOverview({
    preparation: { progress, job_score: score, suggested_jobs: suggested },
    tasks,
    onOpen,
}: {
    preparation: JobPreparation;
    tasks: Task[];
    onOpen: (tab: string) => void;
}) {
    const text = useText().jobs.overview;
    const isResumeDone = progress.resume_percent === 100;
    const isReady = progress.percent === 100;
    const steps = [
        { title: text.resumeStep, isDone: isResumeDone, note: `${progress.resume_percent}%`, tab: 'resumes' },
        // Their pages come in sprint 11
        { title: text.scoreStep, isDone: progress.has_job_score, note: text.soon },
        { title: text.interviewStep, isDone: progress.has_mock_interview, note: text.soon },
    ];

    return (
        <div className="grid gap-4 sm:gap-6">
            <Card>
                <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
                    <div>
                        <h2 className="m-0 text-h3 font-semibold text-os-text">{isReady ? text.ready : text.start}</h2>
                        <p className="m-0 mt-5 mb-2 flex justify-between text-[14px] text-os-muted">
                            {text.preparation} <span className="text-os-text tabular-nums">{progress.percent}%</span>
                        </p>
                        <ProgressBar value={progress.percent} label={text.preparation} />
                        <Button className="mt-6 max-sm:w-full" onClick={() => onOpen(isResumeDone ? 'jobs' : 'resumes')}>
                            {isResumeDone ? text.seeJobs : progress.percent ? text.continue : text.begin}
                        </Button>
                    </div>
                    <ol className="m-0 list-none divide-y divide-os-border-soft border-y border-os-border-soft p-0">
                        {steps.map((step) => {
                            const row = (
                                <>
                                    <span
                                        className={cn(
                                            'flex size-6 shrink-0 items-center justify-center border',
                                            step.isDone ? 'border-os-brand bg-os-brand' : 'border-os-border-stronger',
                                        )}
                                    >
                                        {step.isDone ? <Check aria-hidden className="size-4" /> : null}
                                    </span>
                                    <span className="min-w-0 flex-1 font-sans text-[15px] tracking-normal text-os-text normal-case group-hover:underline group-hover:decoration-os-brand group-hover:underline-offset-4">
                                        {step.title}
                                    </span>
                                    <span className="shrink-0 font-sans text-[13px] tracking-normal text-os-muted normal-case">
                                        {step.isDone ? text.done : step.note}
                                    </span>
                                </>
                            );
                            const rowClass = 'flex w-full items-center gap-4 py-3 text-left';
                            return (
                                <li key={step.title}>
                                    {step.tab ? (
                                        <button type="button" onClick={() => onOpen(step.tab)} className={cn(rowClass, 'group')}>
                                            {row}
                                        </button>
                                    ) : (
                                        <div className={rowClass}>{row}</div>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </Card>

            <div className="grid gap-4 sm:gap-6 xl:grid-cols-2 xl:items-start">
                <div className="grid gap-4 sm:gap-6">
                    <Card className="p-5 sm:p-6">
                        <p className={eyebrowClass}>{text.score}</p>
                        <p className="m-0 mt-2 font-display text-[44px] leading-none font-semibold tracking-[-0.045em] text-os-text">
                            {score === null ? '–' : Math.round(score)}
                            <span className="text-[18px] text-os-muted"> / 100</span>
                        </p>
                        {score === null ? <p className="m-0 mt-3 text-[13px] text-os-muted">{text.scoreHint}</p> : null}
                    </Card>
                    <Card>
                        <CardHeader title={text.suggested} sub={text.suggestedHint}>
                            <button type="button" onClick={() => onOpen('jobs')} className={inlineLinkClass}>
                                {text.seeAll}
                            </button>
                        </CardHeader>
                        {suggested.length ? (
                            <JobList jobs={suggested} />
                        ) : (
                            <p className="m-0 px-4 py-8 text-[15px] text-os-muted sm:px-5">{text.noSuggested}</p>
                        )}
                    </Card>
                </div>
                <TaskList tasks={tasks} canOpenJobs />
            </div>
        </div>
    );
}
