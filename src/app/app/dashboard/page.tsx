import type { Metadata } from 'next';
import Link from 'next/link';
import { TaskList } from '@/components/common/TaskList';
import { AppPage } from '@/components/layout/AppShell';
import { NoAccess } from '@/components/layout/NoAccess';
import { buttonClass } from '@/components/ui/styles';
import { CgpaCard, RiskCard } from '@/features/dashboard/components/AcademicSummary';
import { ProgressSummary } from '@/features/dashboard/components/ProgressSummary';
import { SkillSummary } from '@/features/dashboard/components/SkillSummary';
import { getDashboard } from '@/features/dashboard/queries';
import { readText } from '@/lib/server/preferences';
import { canOpen, getOverview, getProfile, getTasks } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).dashboard.title };
}

export default async function DashboardPage() {
    if (!(await canOpen('dashboard'))) return <NoAccess />;
    const [canOpenAcademic, canOpenJobs, canOpenMentor] = await Promise.all([canOpen('academic'), canOpen('jobs'), canOpen('mentor')]);
    const [{ dashboard: text }, profile, dashboard, tasks, overview] = await Promise.all([
        readText(),
        getProfile(),
        getDashboard(),
        getTasks(),
        // Without the academic menu only this part is missing
        canOpenAcademic ? getOverview() : null,
    ]);
    return (
        <AppPage
            title={text.title}
            subtitle={text.welcome(profile.full_name.split(' ')[0]!)}
            actions={
                canOpenMentor ? (
                    <Link href="/app/mentor" className={buttonClass('primary', 'sm')}>
                        {text.askMentor}
                    </Link>
                ) : null
            }
        >
            <div className="grid gap-4 sm:gap-6">
                <ProgressSummary dashboard={dashboard} />
                <div className="grid gap-4 sm:gap-6 xl:grid-cols-2 xl:items-start">
                    <TaskList tasks={tasks} canOpenJobs={canOpenJobs} />
                    {overview ? <CgpaCard overview={overview} /> : null}
                    <SkillSummary skills={dashboard.skills} />
                    {overview ? <RiskCard overview={overview} /> : null}
                </div>
            </div>
        </AppPage>
    );
}
