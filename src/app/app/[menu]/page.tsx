import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppPage } from '@/components/layout/AppShell';
import { NoAccess } from '@/components/layout/NoAccess';
import { EmptyState } from '@/components/ui';
import { translateServerText } from '@/i18n/server-text';
import { readLang, readText } from '@/lib/server/preferences';
import { getMenus } from '@/lib/server/queries';

/**
 * Pages of the coming sprints. Each one gets its own folder and leaves this list,
 * and this file goes away with the last one.
 */
const COMING = ['dashboard', 'career', 'academic', 'mentor', 'jobs', 'resources', 'users', 'menus', 'manage-jobs', 'manage-resources'];

type Props = { params: Promise<{ menu: string }> };

async function findMenu({ params }: Props) {
    const { menu: slug } = await params;
    if (!COMING.includes(slug)) notFound();
    return (await getMenus()).find((menu) => menu.slug === slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    const [menu, lang, text] = await Promise.all([findMenu(props), readLang(), readText()]);
    return { title: menu ? translateServerText(lang, menu.name) : text.noAccess.title };
}

export default async function ComingPage(props: Props) {
    const [menu, lang, text] = await Promise.all([findMenu(props), readLang(), readText()]);
    if (!menu) return <NoAccess />;
    return (
        <AppPage title={translateServerText(lang, menu.name)}>
            <EmptyState title={text.coming.title} description={text.coming.text} />
        </AppPage>
    );
}
