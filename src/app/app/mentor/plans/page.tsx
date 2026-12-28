import type { Metadata } from 'next';
import { NoAccess } from '@/components/layout/NoAccess';
import { StudyPlans } from '@/features/mentor/components/StudyPlans';
import { getStudyPlans } from '@/features/mentor/queries';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getProfile } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).mentor.plans.title };
}

export default async function StudyPlansPage() {
    if (!(await canOpen('mentor'))) return <NoAccess />;
    const [{ id }, plans] = await Promise.all([getProfile(), getStudyPlans()]);
    return <StudyPlans plans={plans} userId={id} hasReadNotice={await hasReadAiNotice(id)} />;
}
