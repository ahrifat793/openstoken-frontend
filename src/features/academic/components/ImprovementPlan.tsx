'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { AiNotice } from '@/components/common/AiNotice';
import { PlanList } from '@/components/common/PlanList';
import { Button, Card, CardHeader, EmptyState } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Plan, RiskCourse } from '@/lib/types';
import { startImprovementPlan } from '../mutations';

export type PlanProps = { plans: Plan[]; userId: number; hasReadNotice: boolean };

/** Only a course at risk gets a plan, one after another */
export function ImprovementPlan({ atRisk, plans, userId, hasReadNotice }: PlanProps & { atRisk: RiskCourse[] }) {
    const { academic, ai, plans: common } = useText();
    const text = academic.plan;
    const serverText = useServerText();
    /** The course whose button was pressed last */
    const [courseId, setCourseId] = useState<number>();
    const job = useAiJob('improvement_plan', () => toast.success(common.ready));

    function labelOf(course: RiskCourse) {
        if (job.error?.canRetry && course.id === courseId) return ai.tryAgain;
        return plans.some((plan) => plan.course?.id === course.id) ? text.makeAgain : text.make;
    }

    return (
        <div className="grid gap-4 sm:gap-6">
            {atRisk.length ? (
                <>
                    <AiNotice userId={userId} hasRead={hasReadNotice} />
                    <Card>
                        <CardHeader title={text.title} sub={text.hint} />
                        <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                            {atRisk.map((course) => (
                                <li key={course.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
                                    <div className="min-w-0 flex-1 basis-56 [overflow-wrap:anywhere]">
                                        <p className="m-0 text-[15px] font-medium text-os-text">{course.course_name}</p>
                                        <p className="m-0 mt-0.5 text-[13px] text-os-muted">{course.reasons.map(serverText).join(', ')}</p>
                                    </div>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        disabled={job.busy}
                                        loading={job.busy && course.id === courseId}
                                        loadingLabel={common.wait}
                                        onClick={() => {
                                            setCourseId(course.id);
                                            void job.start(() => startImprovementPlan(course.id));
                                        }}
                                    >
                                        {labelOf(course)}
                                        <span className="sr-only">: {course.course_name}</span>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                        {job.busy || job.error ? (
                            <div className="border-t border-os-border p-4 sm:p-5">
                                <AiJobStatus busy={job.busy} error={job.error} label={common.writing} />
                            </div>
                        ) : null}
                    </Card>
                </>
            ) : (
                <EmptyState title={text.none} description={text.noneHint} />
            )}
            {plans.length ? <PlanList plans={plans} /> : null}
        </div>
    );
}
