import type { Metadata } from 'next';
import { NoAccess } from '@/components/layout/NoAccess';
import { ManageJobs } from '@/features/jobs/components/ManageJobs';
import { getAllJobs } from '@/features/jobs/queries';
import { readText } from '@/lib/server/preferences';
import { canOpen } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).jobs.manage.title };
}

export default async function ManageJobsPage() {
    if (!(await canOpen('manage-jobs'))) return <NoAccess />;
    return <ManageJobs jobs={await getAllJobs()} />;
}
