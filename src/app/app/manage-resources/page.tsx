import type { Metadata } from 'next';
import { NoAccess } from '@/components/layout/NoAccess';
import { ManageResources } from '@/features/resources/components/ManageResources';
import { getCategories } from '@/features/resources/queries';
import { readText } from '@/lib/server/preferences';
import { canOpen, getResources } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).resources.manage.title };
}

export default async function ManageResourcesPage() {
    if (!(await canOpen('manage-resources'))) return <NoAccess />;
    const [resources, categories] = await Promise.all([getResources(), getCategories()]);
    return <ManageResources resources={resources} categories={categories} />;
}
