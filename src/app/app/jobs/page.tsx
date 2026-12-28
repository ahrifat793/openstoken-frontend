import type { Metadata } from 'next';
import { AppPage } from '@/components/layout/AppShell';
import { NoAccess } from '@/components/layout/NoAccess';
import { JobsTabs } from '@/features/jobs/components/JobsTabs';
import { getInterviews, getJobPreparation, getOpenJobs, getResumes } from '@/features/jobs/queries';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getProfile, getResources, getStudentProfile, getTasks } from '@/lib/server/queries';

/** The name of the category in the database */
const CAREER_CATEGORY = 'Career Growth';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).jobs.title };
}

export default async function JobsPage() {
    if (!(await canOpen('jobs'))) return <NoAccess />;
    const [text, { id: userId }, student, preparation, tasks, resumes, interviews, jobs, resources, canSeeAll] = await Promise.all([
        readText(),
        getProfile(),
        getStudentProfile(),
        getJobPreparation(),
        getTasks(),
        getResumes(),
        getInterviews(),
        getOpenJobs(),
        getResources(),
        canOpen('resources'),
    ]);
    return (
        <AppPage title={text.jobs.title} subtitle={text.jobs.subtitle}>
            <JobsTabs
                preparation={preparation}
                tasks={tasks}
                resumes={resumes}
                interviews={interviews}
                careerGoal={student.career_goal}
                userId={userId}
                hasReadNotice={await hasReadAiNotice(userId)}
                jobs={jobs}
                resources={resources.filter((item) => item.category.name === CAREER_CATEGORY)}
                canSeeAll={canSeeAll}
            />
        </AppPage>
    );
}
