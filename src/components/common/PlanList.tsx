'use client';

import { useId, useOptimistic, useState } from 'react';
import { Card, CardHeader, Collapse, inlineLinkClass } from '@/components/ui';
import { useSave } from '@/hooks/useSave';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Plan, Task } from '@/lib/types';
import { AiWarning } from './AiNotice';
import { TaskRow } from './TaskList';

/** Plans the AI has made, the newest first and open. Their tasks are on the dashboard too. */
export function PlanList({ plans }: { plans: Plan[] }) {
    return (
        <div className="grid gap-4">
            <AiWarning />
            {plans.map((plan, index) => (
                <PlanCard key={plan.id} plan={plan} startsOpen={index === 0} />
            ))}
        </div>
    );
}

function PlanCard({ plan, startsOpen }: { plan: Plan; startsOpen: boolean }) {
    const { tasks: text, plans, ui } = useText();
    const lang = useLang();
    const id = useId();
    const { save } = useSave();
    const [open, setOpen] = useState(startsOpen);
    const [tasks, finishNow] = useOptimistic<Task[], number>(plan.tasks, (list, taskId) =>
        list.map((task) => (task.id === taskId ? { ...task, completed_at: new Date().toISOString() } : task)),
    );
    const done = tasks.filter((task) => task.completed_at).length;

    function finish(task: Task) {
        save(() => api.patch<Task>(`/api/tasks/${task.id}`, { is_completed: true }), { show: () => finishNow(task.id), message: text.finished });
    }

    return (
        <Card className="[overflow-wrap:anywhere]">
            <CardHeader
                title={plan.title}
                sub={[plan.course?.course_name, formatDate(lang, plan.created_at), plans.done(done, tasks.length)].filter(Boolean).join(' · ')}
            >
                <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={inlineLinkClass}>
                    {open ? ui.hide : ui.show}
                    <span className="sr-only">: {plan.title}</span>
                </button>
            </CardHeader>
            <div id={id}>
                <Collapse open={open}>
                    <p className="m-0 max-w-3xl px-4 py-4 text-[15px] leading-relaxed whitespace-pre-line text-os-text-soft sm:px-5">{plan.content}</p>
                    <ul aria-label={text.title} className="m-0 list-none divide-y divide-os-border-soft border-t border-os-border p-0">
                        {tasks.map((task) => (
                            <li key={task.id}>
                                <TaskRow task={task} onFinish={() => finish(task)} />
                            </li>
                        ))}
                    </ul>
                </Collapse>
            </div>
        </Card>
    );
}
