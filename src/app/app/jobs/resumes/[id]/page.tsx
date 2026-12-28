import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { ResumeBuilder } from '@/features/jobs/components/ResumeBuilder';
import { getResume } from '@/features/jobs/queries';
import { BackendError } from '@/lib/server/backend';
import { rowId } from '@/lib/server/params';
import { readText } from '@/lib/server/preferences';
import { canOpen } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).jobs.builder.title };
}

export default async function ResumePage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await canOpen('jobs'))) return <NoAccess />;
    const id = rowId((await params).id);
    if (!id) notFound();
    const resume = await getResume(id).catch((error: unknown) => {
        if (error instanceof BackendError && error.status === 404) notFound();
        throw error;
    });
    // An uploaded PDF can't be edited
    if (!resume.content) redirect('/app/jobs?tab=resumes');
    return <ResumeBuilder key={resume.id} resume={resume} />;
}
