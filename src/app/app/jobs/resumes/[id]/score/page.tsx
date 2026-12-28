import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { ResumeScore } from '@/features/jobs/components/ResumeScore';
import { getResume } from '@/features/jobs/queries';
import { rowId } from '@/lib/server/params';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getProfile } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).jobs.score.title };
}

export default async function ResumeScorePage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await canOpen('jobs'))) return <NoAccess />;
    const id = rowId((await params).id);
    if (!id) notFound();
    const [{ id: userId }, resume] = await Promise.all([getProfile(), getResume(id)]);
    return <ResumeScore key={id} resume={resume} userId={userId} hasReadNotice={await hasReadAiNotice(userId)} />;
}
