'use client';

import { MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { Button, cardClass, ConfirmDialog, DataTable, Menu, Pill, type Column } from '@/components/ui';
import { useDeleteRow } from '@/hooks/useDeleteRow';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import { deleteCourse, deleteSemester } from '../mutations';
import type { AcademicOverview } from '@/lib/types';
import type { Course, Semester } from '../types';

/** Every semester with its courses, the newest first */
export function Results({
    overview,
    semesters,
    onSemester,
    onCourse,
}: {
    overview: AcademicOverview;
    semesters: Semester[];
    /** Opens the form. Without a semester it adds one. */
    onSemester: (semester: Semester | null) => void;
    onCourse: (semesterId: number, course: Course | null) => void;
}) {
    const { academic: text, table } = useText();
    const serverText = useServerText();
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const courseRemoval = useDeleteRow<Course>(
        ({ id }) => deleteCourse(id),
        ({ course_name }) => table.deleted(course_name),
    );
    const semesterRemoval = useDeleteRow<Semester>(
        ({ id }) => deleteSemester(id),
        ({ name }) => table.deleted(serverText(name)),
    );
    const removals = [
        { ...courseRemoval, title: text.deleteCourse, hint: courseRemoval.target && text.deleteCourseHint(courseRemoval.target.course_name) },
        {
            ...semesterRemoval,
            title: text.deleteSemester,
            hint: semesterRemoval.target && text.deleteSemesterHint(serverText(semesterRemoval.target.name), semesterRemoval.target.courses.length),
        },
    ];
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
            id: 'actions',
            header: table.actions,
            hideHeader: true,
            width: '2.75rem',
            cell: (row) => (
                <Menu
                    label={table.actionsFor(row.course_name)}
                    trigger={<MoreVertical aria-hidden className="size-4" />}
                    onOpenChange={(open) => setOpenMenu(open ? row.id : null)}
                    items={[
                        { label: table.edit, onSelect: () => onCourse(row.semester_id, row) },
                        { label: table.delete, danger: true, onSelect: () => courseRemoval.ask(row) },
                    ]}
                />
            ),
        },
    ];

    return (
        <div className="grid gap-8">
            {semesters.toReversed().map((item) => {
                const name = serverText(item.name);
                const result = overview.semesters.find((other) => other.semester_no === item.semester_no);
                return (
                    <section key={item.id} aria-label={name} className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                            <div className="min-w-0 [overflow-wrap:anywhere]">
                                <h2 className="m-0 font-display text-[20px] font-semibold tracking-[-0.03em] text-os-text">{name}</h2>
                                <p className="m-0 text-[13px] text-os-muted">
                                    {[
                                        serverText(`Semester ${item.semester_no}`) === name ? '' : serverText(`Semester ${item.semester_no}`),
                                        result ? text.gpa(result.gpa.toFixed(2)) : text.noResult,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="secondary" size="sm" aria-label={text.addCourseTo(name)} onClick={() => onCourse(item.id, null)}>
                                    {text.addCourse}
                                </Button>
                                <Menu
                                    label={table.actionsFor(name)}
                                    trigger={<MoreVertical aria-hidden className="size-4" />}
                                    items={[
                                        { label: table.edit, onSelect: () => onSemester(item) },
                                        { label: table.delete, danger: true, onSelect: () => semesterRemoval.ask(item) },
                                    ]}
                                />
                            </div>
                        </div>
                        {item.courses.length ? (
                            <DataTable label={name} columns={columns} rows={item.courses} leaving={courseRemoval.leaving} raised={openMenu} />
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
            {removals.map((removal) => (
                <ConfirmDialog
                    key={removal.title}
                    open={removal.target !== null}
                    onClose={removal.cancel}
                    title={removal.title}
                    description={removal.hint}
                    confirmLabel={table.delete}
                    cancelLabel={table.keep}
                    busyLabel={table.deleting}
                    danger
                    busy={removal.busy}
                    onConfirm={() => void removal.confirm()}
                />
            ))}
        </div>
    );
}
