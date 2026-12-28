'use client';

import { Card, CardHeader, eyebrowClass, Pill } from '@/components/ui';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import type { AcademicOverview } from '@/lib/types';
import type { Activity } from '../types';

export function Achievements({ overview, activities }: { overview: AcademicOverview; activities: Activity[] }) {
    const text = useText().academic.achievements;
    const serverText = useServerText();
    const lang = useLang();
    const { best_semester: best, perfect_attendance: perfect } = overview;

    return (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-start">
            <div className="grid min-w-0 gap-4 sm:gap-6">
                <Card className="p-5 sm:p-6">
                    <h2 className={eyebrowClass}>{text.best}</h2>
                    {best ? (
                        <>
                            <p className="m-0 mt-3 font-display text-[52px] leading-none font-semibold tracking-[-0.045em] text-os-text">
                                {best.gpa.toFixed(2)}
                            </p>
                            <p className="m-0 mt-3 text-[15px] [overflow-wrap:anywhere] text-os-muted">{text.bestIn(serverText(best.name))}</p>
                        </>
                    ) : (
                        <p className="m-0 mt-3 text-[15px] text-os-muted">{text.noBest}</p>
                    )}
                </Card>
                <Card className="p-5 sm:p-6">
                    <h2 className={eyebrowClass}>{text.perfect}</h2>
                    {perfect.length ? (
                        <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
                            {perfect.map((course) => (
                                <li key={course.id} className="flex items-center justify-between gap-4 text-[15px] text-os-text">
                                    <span className="min-w-0 [overflow-wrap:anywhere]">
                                        {course.course_name} <span className="text-os-muted">· {serverText(`Semester ${course.semester_no}`)}</span>
                                    </span>
                                    <Pill tone="success">100%</Pill>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="m-0 mt-3 text-[15px] text-os-muted">{text.noPerfect}</p>
                    )}
                </Card>
            </div>
            <Card>
                <CardHeader title={text.activity} />
                {activities.length ? (
                    <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                        {activities.map((item) => (
                            <li key={item.id} className="flex justify-between gap-4 px-4 py-3.5 text-[15px] sm:px-5">
                                <span className="min-w-0 [overflow-wrap:anywhere] text-os-text">{serverText(item.title)}</span>
                                <time dateTime={item.created_at} className="shrink-0 text-[13px] text-os-muted">
                                    {formatDate(lang, item.created_at)}
                                </time>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="m-0 px-4 py-8 text-[15px] text-os-muted sm:px-5">{text.noActivity}</p>
                )}
            </Card>
        </div>
    );
}
