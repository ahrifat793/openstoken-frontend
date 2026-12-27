'use client';

import { useState } from 'react';
import { buttonClass, Collapse, inlineLinkClass, Pill } from '@/components/ui';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import type { Job } from '../types';

export function JobList({ jobs }: { jobs: Job[] }) {
    return (
        <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
            {jobs.map((job) => (
                <JobRow key={job.id} job={job} />
            ))}
        </ul>
    );
}

function JobRow({ job }: { job: Job }) {
    const { jobs: text, ui } = useText();
    const lang = useLang();
    const [open, setOpen] = useState(false);
    return (
        <li className="px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1 basis-52 [overflow-wrap:anywhere]">
                    <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-medium text-os-text">
                        {job.title}
                        {job.suits_you ? <Pill tone="brand">{text.suitsYou}</Pill> : null}
                    </p>
                    <p className="m-0 mt-1 text-[13px] text-os-muted">
                        {job.company} · {text.types[job.type]} · {text.applyBy(formatDate(lang, job.deadline))}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {job.description ? (
                        <button
                            type="button"
                            aria-expanded={open}
                            aria-controls={`job-${job.id}`}
                            aria-label={text.detailsOf(job.title)}
                            onClick={() => setOpen(!open)}
                            className={inlineLinkClass}
                        >
                            {open ? ui.hide : text.details}
                        </button>
                    ) : null}
                    <a
                        href={job.apply_url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={text.applyFor(job.title, job.company)}
                        className={buttonClass('secondary', 'sm')}
                    >
                        {text.apply}
                    </a>
                </div>
            </div>
            {job.description ? (
                <div id={`job-${job.id}`}>
                    <Collapse open={open}>
                        <p className="m-0 max-w-2xl pt-3 text-[14px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere] text-os-muted">
                            {job.description}
                        </p>
                    </Collapse>
                </div>
            ) : null}
        </li>
    );
}
