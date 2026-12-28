import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { Interview } from '@/features/jobs/components/Interview';
import { getInterview } from '@/features/jobs/queries';
import { rowId } from '@/lib/server/params';
import { readText } from '@/lib/server/preferences';
import { canOpen } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).jobs.interview.title };
}

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await canOpen('jobs'))) return <NoAccess />;
    const id = rowId((await params).id);
    if (!id) notFound();
    return <Interview key={id} interview={await getInterview(id)} />;
}
