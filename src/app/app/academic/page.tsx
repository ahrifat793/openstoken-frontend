import type { Metadata } from 'next';
import { NoAccess } from '@/components/layout/NoAccess';
import { AcademicTabs } from '@/features/academic/components/AcademicTabs';
import { getActivities, getSemesters } from '@/features/academic/queries';
import { readText } from '@/lib/server/preferences';
import { canOpen, getOverview } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).academic.title };
}

export default async function AcademicPage() {
    if (!(await canOpen('academic'))) return <NoAccess />;
    const [overview, semesters, activities] = await Promise.all([getOverview(), getSemesters(), getActivities()]);
    return <AcademicTabs overview={overview} semesters={semesters} activities={activities} />;
}
