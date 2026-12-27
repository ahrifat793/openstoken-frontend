'use client';

import { Button, cardClass, DataTable, Pill, type Column } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import type { Course, Overview, Semester } from '../types';

/** Every semester with its courses, the newest first */
export function Results({
    overview,
    semesters,
    onSemester,
    onCourse,
}: {
    overview: Overview;
    semesters: Semester[];
    /** Opens the form. Without a semester it adds one. */
    onSemester: (semester: Semester | null) => void;
    onCourse: (semesterId: number, course: Course | null) => void;
}) {
    const { academic: text, table } = useText();
    const serverText = useServerText();
    const atRisk = overview.at_risk.map((course) => course.id);

    const columns: Column<Course>[] = [
        {
            id: 'course',
            header: text.course,
            width: 'minmax(0,2.4fr)',
            cell: (course) => (
                <div className="[overflow-wrap:anywhere]">
                    <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-medium text-os-text">
                        {course.course_name}
                        {atRisk.includes(course.id) ? <Pill tone="danger">{text.atRisk}</Pill> : null}
                    </p>
                    <p className="m-0 text-[13px]">
                        {course.course_code} · {text.credits(course.credit)}
                    </p>
                </div>
            ),
        },
        {
            id: 'marks',
            header: text.marks,
            width: 'minmax(0,1fr)',
            cell: (course) => <span className="tabular-nums">{course.marks === null ? text.notOut : `${course.marks}%`}</span>,
        },
        {
            id: 'grade',
            header: text.grade,
            width: '6rem',
            cell: (course) => (course.grade ? <Pill>{course.grade}</Pill> : <Pill tone="quiet">{text.running}</Pill>),
        },
        {
            id: 'attendance',
            header: text.attendance,
            width: 'minmax(0,1fr)',
            cell: (course) =>
                course.attendance === null ? (
                    <span className="max-md:hidden">–</span>
                ) : (
                    <span className="tabular-nums">
                        {course.attendance}%<span className="md:hidden"> {text.present}</span>
                    </span>
                ),
        },
        {
            id: 'edit',
            header: table.edit,
            hideHeader: true,
            width: '7rem',
            cell: (course) => (
                <Button variant="ghost" size="sm" aria-label={text.editOf(course.course_name)} onClick={() => onCourse(course.semester_id, course)}>
                    {table.edit}
                </Button>
            ),
        },
    ];

    return (
        <div className="grid gap-8">
            {semesters.toReversed().map((semester) => {
                const name = serverText(semester.name);
                const result = overview.semesters.find((item) => item.semester_no === semester.semester_no);
                return (
                    <section key={semester.id} aria-label={name} className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                            <div className="min-w-0 [overflow-wrap:anywhere]">
                                <h2 className="m-0 font-display text-[20px] font-semibold tracking-[-0.03em] text-os-text">{name}</h2>
                                <p className="m-0 text-[13px] text-os-muted">
                                    {[
                                        serverText(`Semester ${semester.semester_no}`) === name ? '' : serverText(`Semester ${semester.semester_no}`),
                                        result ? text.gpa(result.gpa.toFixed(2)) : text.noResult,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" aria-label={text.editOf(name)} onClick={() => onSemester(semester)}>
                                    {table.edit}
                                </Button>
                                <Button variant="secondary" size="sm" aria-label={text.addCourseTo(name)} onClick={() => onCourse(semester.id, null)}>
                                    {text.addCourse}
                                </Button>
                            </div>
                        </div>
                        {semester.courses.length ? (
                            <DataTable label={name} columns={columns} rows={semester.courses} />
                        ) : (
                            <p className={cn(cardClass, 'm-0 px-4 py-8 text-[15px] text-os-muted sm:px-6')}>{text.noCourses}</p>
                        )}
                    </section>
                );
            })}
            {semesters.length < 12 ? (
                <Button variant="secondary" className="justify-self-start" onClick={() => onSemester(null)}>
                    {text.addSemester}
                </Button>
            ) : null}
        </div>
    );
}
