'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { AppPage } from '@/components/layout/AppShell';
import { Button, EmptyState, StatCard, Tabs } from '@/components/ui';
import { useTabParam } from '@/hooks/useTabParam';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { AcademicOverview } from '@/lib/types';
import type { Activity, Course, Semester } from '../types';
import { Achievements } from './Achievements';
import { CourseDialog } from './CourseDialog';
import { ImprovementPlan, type PlanProps } from './ImprovementPlan';
import { Overview } from './Overview';
import { Results } from './Results';
import { SemesterDialog } from './SemesterDialog';

export function AcademicTabs({
    overview,
    semesters,
    activities,
    ...planProps
}: PlanProps & { overview: AcademicOverview; semesters: Semester[]; activities: Activity[] }) {
    const router = useRouter();
    const { academic: text, table } = useText();
    const serverText = useServerText();
    const [tab, setTab] = useTabParam('overview');
    const [semesterForm, setSemesterForm] = useState<{ semester: Semester | null } | null>(null);
    const [courseForm, setCourseForm] = useState<{ course: Course | null; semesterId: number } | null>(null);
    const last = semesters.at(-1);
    const openSemester = (semester: Semester | null) => setSemesterForm({ semester });

    function onSaved(name: string, isNew: boolean) {
        setSemesterForm(null);
        setCourseForm(null);
        toast.success(isNew ? table.added(name) : table.saved);
        // There the new one can be seen, and courses can be added to a new semester
        if (isNew) setTab('results');
        router.refresh();
    }

    return (
        <AppPage
            title={text.title}
            subtitle={text.subtitle}
            actions={
                last ? (
                    <Button size="sm" onClick={() => setCourseForm({ course: null, semesterId: last.id })}>
                        {text.addCourse}
                    </Button>
                ) : null
            }
        >
            {last ? (
                <>
                    <div className="mb-4 grid grid-cols-2 gap-3 sm:mb-6 sm:gap-4 lg:grid-cols-5 max-lg:*:last:col-span-2">
                        <StatCard label={text.cgpa} value={overview.cgpa?.toFixed(2) ?? '–'} hint={text.cgpaHint} />
                        <StatCard
                            label={text.attendance}
                            value={overview.attendance === null ? '–' : `${overview.attendance}%`}
                            hint={text.attendanceHint}
                        />
                        <StatCard label={text.total} value={String(overview.total_courses)} hint={text.semesters(semesters.length)} />
                        <StatCard
                            label={text.completed}
                            value={String(overview.completed_courses)}
                            hint={text.stillRunning(overview.total_courses - overview.completed_courses)}
                        />
                        <StatCard
                            label={text.atRisk}
                            value={String(overview.at_risk.length)}
                            hint={overview.at_risk.length ? text.needAttention : text.allGood}
                        />
                    </div>
                    <Tabs
                        label={text.title}
                        value={tab}
                        onChange={setTab}
                        tabs={[
                            {
                                id: 'overview',
                                label: text.overviewTab,
                                content: <Overview overview={overview} semesters={semesters} onPlan={() => setTab('plan')} />,
                            },
                            {
                                id: 'results',
                                label: text.resultsTab,
                                content: (
                                    <Results
                                        overview={overview}
                                        semesters={semesters}
                                        onSemester={openSemester}
                                        onCourse={(semesterId, course) => setCourseForm({ course, semesterId })}
                                    />
                                ),
                            },
                            { id: 'plan', label: text.plan.tab, content: <ImprovementPlan atRisk={overview.at_risk} {...planProps} /> },
                            {
                                id: 'achievements',
                                label: text.achievements.tab,
                                content: <Achievements overview={overview} activities={activities} />,
                            },
                        ]}
                    />
                </>
            ) : (
                <EmptyState title={text.start} description={text.startHint}>
                    <Button onClick={() => openSemester(null)}>{text.addSemester}</Button>
                </EmptyState>
            )}

            <SemesterDialog
                open={semesterForm !== null}
                semester={semesterForm?.semester ?? null}
                semesters={semesters}
                onClose={() => setSemesterForm(null)}
                onSaved={(semester, isNew) => onSaved(serverText(semester.name), isNew)}
            />
            <CourseDialog
                open={courseForm !== null}
                course={courseForm?.course ?? null}
                semesterId={courseForm?.semesterId ?? 0}
                semesters={semesters}
                onClose={() => setCourseForm(null)}
                onSaved={(course, isNew) => onSaved(course.course_name, isNew)}
            />
        </AppPage>
    );
}
