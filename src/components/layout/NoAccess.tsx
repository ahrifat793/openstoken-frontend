import Link from 'next/link';
import { buttonClass, EmptyState } from '@/components/ui';
import { readText } from '@/lib/server/preferences';
import { AppPage } from './AppShell';

/** In place of a page whose menu this user does not have */
export async function NoAccess() {
    const text = (await readText()).noAccess;
    return (
        <AppPage title={text.title}>
            <EmptyState title={text.heading} description={text.text}>
                <Link href="/app" className={buttonClass('secondary', 'sm')}>
                    {text.back}
                </Link>
            </EmptyState>
        </AppPage>
    );
}
