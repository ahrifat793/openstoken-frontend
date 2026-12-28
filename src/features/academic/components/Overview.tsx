'use client';

import { RiskList } from '@/components/common/RiskList';
import { BarChart, Button, Card, CardHeader, fieldClass, ProgressBar, Swap } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { AcademicOverview } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { Semester } from '../types';

const emptyClass = 'm-0 px-4 py-8 text-[15px] text-os-muted sm:px-5';

export function Overview({ overview, semesters, onPlan }: { overview: AcademicOverview; semesters: Semester[]; onPlan: () => void }) {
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
                <CardHeader title={text.riskTitle} sub={overview.at_risk.length ? text.riskHint : text.noRisk}>
                    {overview.at_risk.length ? (
                        <Button variant="secondary" size="sm" onClick={onPlan}>
                            {text.plan.make}
                        </Button>
                    ) : null}
                </CardHeader>
                <RiskList courses={overview.at_risk} />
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
