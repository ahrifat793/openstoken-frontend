'use client';

import { BarChart, Card, CardHeader, fieldClass, Pill, ProgressBar, Swap } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import type { Overview as OverviewData, Semester } from '../types';

const emptyClass = 'm-0 px-4 py-8 text-[15px] text-os-muted sm:px-5';

export function Overview({ overview, semesters }: { overview: OverviewData; semesters: Semester[] }) {
    const text = useText().academic;
    const serverText = useServerText();
    const { params, setAddress } = useAddress();
    // At first the last semester that has courses
    const semester =
        semesters.find((item) => String(item.semester_no) === params.get('semester')) ??
        semesters.findLast((item) => item.courses.length) ??
        semesters[0]!;

    return (
        <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
            <Card>
                <CardHeader title={text.graph} sub={text.graphHint} />
                {overview.semesters.length ? (
                    <div className="p-4 sm:p-5">
                        <BarChart
                            label={`${text.graph}, ${text.graphHint}`}
                            points={overview.semesters.map((item) => ({ label: text.short(item.semester_no), value: item.gpa }))}
                            max={4}
                            format={(value) => value.toFixed(2)}
                        />
                    </div>
                ) : (
                    <p className={emptyClass}>{text.noGraph}</p>
                )}
            </Card>

            <Card>
                <CardHeader title={text.riskTitle} sub={overview.at_risk.length ? text.riskHint : text.noRisk} />
                <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                    {overview.at_risk.map((course) => (
                        <li key={course.id} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
                            <div className="min-w-0 [overflow-wrap:anywhere]">
                                <p className="m-0 text-[15px] font-medium text-os-text">{course.course_name}</p>
                                <p className="m-0 mt-0.5 text-[13px] text-os-muted">{course.reasons.map(serverText).join(', ')}</p>
                            </div>
                            <Pill tone="danger">{text.atRisk}</Pill>
                        </li>
                    ))}
                </ul>
            </Card>

            <Card className="xl:col-span-2">
                <CardHeader title={text.subjects} sub={text.subjectsHint}>
                    <select
                        aria-label={text.semester}
                        value={semester.semester_no}
                        onChange={(event) => setAddress({ semester: event.target.value })}
                        className={cn(fieldClass, 'w-44')}
                    >
                        {semesters.map((item) => (
                            <option key={item.id} value={item.semester_no}>
                                {serverText(item.name)}
                            </option>
                        ))}
                    </select>
                </CardHeader>
                <Swap id={String(semester.id)}>
                    {semester.courses.length ? (
                        <ul className="m-0 grid list-none gap-x-12 gap-y-5 p-4 sm:p-5 md:grid-cols-2">
                            {semester.courses.map((course) => (
                                <li key={course.id} className="min-w-0">
                                    <p className="m-0 mb-2 flex justify-between gap-3 text-[14px]">
                                        <span className="min-w-0 [overflow-wrap:anywhere] text-os-text">{course.course_name}</span>
                                        <span className="shrink-0 text-os-muted tabular-nums">
                                            {course.marks === null ? text.notOut : `${course.marks}%`}
                                        </span>
                                    </p>
                                    <ProgressBar value={course.marks ?? 0} label={text.marksOf(course.course_name)} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className={emptyClass}>{text.noCourses}</p>
                    )}
                </Swap>
            </Card>
        </div>
    );
}
