import type { Metadata } from 'next';
import { AppPage } from '@/components/layout/AppShell';
import { NoAccess } from '@/components/layout/NoAccess';
import { ResourceBrowser } from '@/features/resources/components/ResourceBrowser';
import { getCategories, getSocialLinks } from '@/features/resources/queries';
import { readText } from '@/lib/server/preferences';
import { canOpen, getResources } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).resources.title };
}

export default async function ResourcesPage() {
    if (!(await canOpen('resources'))) return <NoAccess />;
    const [text, resources, categories, links] = await Promise.all([readText(), getResources(), getCategories(), getSocialLinks()]);
    return (
        <AppPage title={text.resources.title} subtitle={text.resources.subtitle}>
            <ResourceBrowser resources={resources} categories={categories} links={links} />
        </AppPage>
    );
}
