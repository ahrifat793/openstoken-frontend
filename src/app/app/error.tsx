'use client';

import { AppPage } from '@/components/layout/AppShell';
import { Button, EmptyState } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';

/** Shown when one page fails. The sidebar stays, so the user can go on. */
export default function AppErrorPage({ retry }: { error: unknown; retry: () => void }) {
    const text = useText().error;
    return (
        <AppPage title={text.title}>
            <EmptyState title={text.title} description={text.text}>
                <Button size="sm" onClick={retry}>
                    {text.retry}
                </Button>
            </EmptyState>
        </AppPage>
    );
}
