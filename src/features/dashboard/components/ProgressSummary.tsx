'use client';

import { StatCard } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import type { JobProgress } from '@/lib/types';
import type { Dashboard } from '../types';

/** The four numbers at the top */
export function ProgressSummary({ dashboard }: { dashboard: Dashboard }) {
    const text = useText().dashboard;
    const { percent, total_tasks: total, completed_tasks: completed, job_preparation: job } = dashboard.progress;
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard label={text.progress} value={`${percent}%`} hint={text.progressHint} progress={percent} />
            <StatCard
                label={text.tasksDone}
                value={`${completed}/${total}`}
                hint={completed < total ? text.tasksLeft(total - completed) : text.allDone}
                progress={total ? (100 * completed) / total : 0}
            />
            <StatCard label={text.job} value={`${job.percent}%`} hint={text[nextStep(job)]} progress={job.percent} />
            <StatCard label={text.points} value={String(dashboard.rating_points)} hint={text.pointsHint} />
        </div>
    );
}

function nextStep(job: JobProgress) {
    if (job.resume_percent < 100) return 'nextResume';
    if (!job.has_job_score) return 'nextScore';
    return job.has_mock_interview ? 'ready' : 'nextInterview';
}
