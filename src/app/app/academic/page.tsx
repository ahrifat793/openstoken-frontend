import type { Metadata } from 'next';
import { NoAccess } from '@/components/layout/NoAccess';
import { AcademicTabs } from '@/features/academic/components/AcademicTabs';
import { getActivities, getImprovementPlans, getSemesters } from '@/features/academic/queries';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getOverview, getProfile } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).academic.title };
}

export default async function AcademicPage() {
    if (!(await canOpen('academic'))) return <NoAccess />;
    const [{ id }, overview, semesters, activities, plans] = await Promise.all([
        getProfile(),
        getOverview(),
        getSemesters(),
        getActivities(),
        getImprovementPlans(),
    ]);
    return (
        <AcademicTabs
            overview={overview}
            semesters={semesters}
            activities={activities}
            plans={plans}
            userId={id}
            hasReadNotice={await hasReadAiNotice(id)}
        />
    );
}
