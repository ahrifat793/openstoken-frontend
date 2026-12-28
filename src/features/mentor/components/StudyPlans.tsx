'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { AiNotice } from '@/components/common/AiNotice';
import { PlanList } from '@/components/common/PlanList';
import { AppPage } from '@/components/layout/AppShell';
import { Button, buttonClass, Card, CardHeader, TextareaField, TextField } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Plan } from '@/lib/types';
import { startStudyPlan } from '../mutations';

// The same limits as in FastAPI
const MAX_GOAL = 500;
const [MIN_DAYS, MAX_DAYS] = [3, 90];

export function StudyPlans({ plans, userId, hasReadNotice }: { plans: Plan[]; userId: number; hasReadNotice: boolean }) {
    const { ai, mentor, plans: common } = useText();
    const text = mentor.plans;
    const serverText = useServerText();
    const [goal, setGoal] = useState('');
    const [days, setDays] = useState('14');
    const [errors, setErrors] = useState<{ goal?: string; days?: string }>({});
    const job = useAiJob('study_plan', () => {
        setGoal('');
        toast.success(common.ready);
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        if (job.busy) return;
        const isDays = /^\d+$/.test(days) && Number(days) >= MIN_DAYS && Number(days) <= MAX_DAYS;
        const found = { goal: goal.trim() ? undefined : text.goalRequired, days: isDays ? undefined : text.daysWrong };
        setErrors(found);
        if (found.goal || found.days) return document.getElementById(found.goal ? 'goal' : 'days')?.focus();
        void job.start(() => startStudyPlan(goal.trim(), Number(days)));
    }

    const ofServer = (field: string) => {
        const message = job.error?.of(field);
        return message && serverText(message);
    };

    return (
        <AppPage
            title={text.title}
            subtitle={text.subtitle}
            actions={
                <Link href="/app/mentor" className={buttonClass('secondary', 'sm')}>
                    {text.back}
                </Link>
            }
        >
            <div className="grid max-w-5xl gap-4 sm:gap-6">
                <AiNotice userId={userId} hasRead={hasReadNotice} />
                <form noValidate onSubmit={submit}>
                    <Card>
                        <CardHeader title={text.new} sub={text.newHint} />
                        <div className="grid gap-5 p-4 sm:p-5">
                            <TextareaField
                                id="goal"
                                label={text.goal}
                                placeholder={text.goalExample}
                                rows={2}
                                maxLength={MAX_GOAL}
                                value={goal}
                                error={errors.goal ?? ofServer('goal')}
                                onChange={(event) => setGoal(event.target.value)}
                            />
                            <TextField
                                id="days"
                                label={text.days}
                                type="number"
                                inputMode="numeric"
                                min={MIN_DAYS}
                                max={MAX_DAYS}
                                value={days}
                                hint={text.daysHint}
                                error={errors.days ?? ofServer('days')}
                                onChange={(event) => setDays(event.target.value)}
                                className="sm:w-44"
                            />
                            <AiJobStatus busy={job.busy} error={job.error} label={common.writing} />
                            <Button type="submit" loading={job.busy} loadingLabel={common.wait} className="sm:justify-self-start">
                                {job.error?.canRetry ? ai.tryAgain : text.submit}
                            </Button>
                        </div>
                    </Card>
                </form>
                {plans.length ? <PlanList plans={plans} /> : <p className="m-0 text-[15px] text-os-muted">{text.none}</p>}
            </div>
        </AppPage>
    );
}
