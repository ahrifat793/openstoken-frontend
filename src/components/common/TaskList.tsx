'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useOptimistic, useState } from 'react';
import { Button, Card, CardHeader, Collapse, FilterTabs, iconButtonClass, inlineLinkClass, Pill, Swap } from '@/components/ui';
import { useSave } from '@/hooks/useSave';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { api } from '@/lib/api';
import { daysUntil, formatDate } from '@/lib/format';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';

const SHORT_LIST = 5;

// FastAPI gives these two to every student and finishes them itself. Tasks of a plan always have a last day.
const RESUME_TASK = 'Complete your resume';
const INTERVIEW_TASK = 'Take a mock interview';

/** On the dashboard and the jobs page. Finishing a task gives points. */
export function TaskList({ tasks, canOpenJobs }: { tasks: Task[]; canOpenJobs: boolean }) {
    const text = useText().tasks;
    const { save } = useSave();
    const [leaving, leave] = useOptimistic<number[], number>([], (ids, id) => [...ids, id]);
    const [view, setView] = useState<'open' | 'done'>('open');
    const [showAll, setShowAll] = useState(false);

    const open = tasks.filter((task) => !task.completed_at);
    const done = tasks.filter((task) => task.completed_at);
    const left = open.length - leaving.length;
    const rows = view === 'open' ? open : done;
    // The rows that fold up make room for the next ones
    const shown = showAll ? rows : rows.slice(0, SHORT_LIST + (view === 'open' ? leaving.length : 0));

    function finish(task: Task) {
        save(() => api.patch<Task>(`/api/tasks/${task.id}`, { is_completed: true }), { show: () => leave(task.id), message: text.finished });
    }

    return (
        <Card>
            <CardHeader title={text.title} sub={left ? text.left(left) : text.noneLeft}>
                <FilterTabs
                    label={text.title}
                    value={view}
                    onChange={(next) => {
                        setView(next);
                        setShowAll(false);
                    }}
                    options={[
                        { value: 'open', label: text.open, count: left },
                        { value: 'done', label: text.done, count: done.length + leaving.length },
                    ]}
                />
            </CardHeader>
            <Swap id={view}>
                <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                    {shown.map((task) => (
                        <li key={task.id}>
                            <Collapse open={view === 'done' || !leaving.includes(task.id)}>
                                <TaskRow task={task} canOpenJobs={canOpenJobs} onFinish={() => finish(task)} />
                            </Collapse>
                        </li>
                    ))}
                </ul>
                {rows.length - (view === 'open' ? leaving.length : 0) ? null : (
                    <p className="m-0 px-4 py-8 text-[15px] text-os-muted sm:px-5">{view === 'open' ? text.emptyOpen : text.emptyDone}</p>
                )}
                {shown.length < rows.length ? (
                    <div className="border-t border-os-border px-2 py-1.5 sm:px-3">
                        <Button variant="ghost" size="sm" className="px-2" onClick={() => setShowAll(true)}>
                            {text.showAll(rows.length)}
                        </Button>
                    </div>
                ) : null}
            </Swap>
        </Card>
    );
}

export function TaskRow({ task, canOpenJobs = false, onFinish }: { task: Task; canOpenJobs?: boolean; onFinish: () => void }) {
    const { tasks: text, ui } = useText();
    const lang = useLang();
    const serverText = useServerText();
    const [expanded, setExpanded] = useState(false);
    const title = serverText(task.title);
    const isDone = task.completed_at !== null;
    const finishesItself = !task.due_date && (task.title === RESUME_TASK || task.title === INTERVIEW_TASK);

    const notes = [];
    if (task.completed_at) notes.push(text.finishedOn(formatDate(lang, task.completed_at)));
    else if (finishesItself) notes.push(task.title === RESUME_TASK ? text.resumeHint : text.interviewHint);
    else if (task.due_date) notes.push(text.until(formatDate(lang, task.due_date)));

    return (
        <div className="px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
                {isDone || finishesItself ? (
                    <span
                        aria-hidden
                        className={cn(
                            'flex size-9 shrink-0 items-center justify-center border pointer-coarse:size-11',
                            isDone ? 'border-os-success-border bg-os-success-bg text-os-success' : 'border-dashed border-os-border-stronger',
                        )}
                    >
                        {isDone ? <Check className="size-4" /> : null}
                    </span>
                ) : (
                    <button
                        type="button"
                        aria-label={text.markDone(title)}
                        onClick={onFinish}
                        className={cn(iconButtonClass, 'text-transparent hover:text-os-brand focus-visible:text-os-brand')}
                    >
                        <Check aria-hidden className="size-4" />
                    </button>
                )}
                <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <p className="m-0 text-[15px] font-medium text-os-text">{title}</p>
                    <p className="m-0 mt-0.5 text-[13px] text-os-muted">{notes}</p>
                </div>
                {isDone || !task.due_date ? null : <DuePill date={task.due_date} />}
                {task.description ? (
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`task-${task.id}`}
                        aria-label={text.detailsOf(title)}
                        onClick={() => setExpanded(!expanded)}
                        className={inlineLinkClass}
                    >
                        {expanded ? ui.hide : text.details}
                    </button>
                ) : null}
                {!isDone && finishesItself && canOpenJobs ? (
                    <Link href={`/app/jobs?tab=${task.title === RESUME_TASK ? 'resumes' : 'interviews'}`} className={inlineLinkClass}>
                        {task.title === RESUME_TASK ? text.openResumes : text.openInterviews}
                    </Link>
                ) : null}
            </div>
            {task.description ? (
                <div id={`task-${task.id}`}>
                    <Collapse open={expanded}>
                        <p className="m-0 max-w-2xl pt-2 pl-12 text-[14px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere] text-os-muted">
                            {task.description}
                        </p>
                    </Collapse>
                </div>
            ) : null}
        </div>
    );
}

function DuePill({ date }: { date: string }) {
    const text = useText().tasks;
    const days = daysUntil(date);
    if (days < 0) return <Pill tone="danger">{text.overdue}</Pill>;
    if (days > 1) return null;
    return <Pill tone="brand">{days ? text.tomorrow : text.today}</Pill>;
}
