'use client';

import { BrandMark } from '@/components/layout/Brand';
import { Button } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';

/** Shown when a page fails. The reason stays in the server log. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
    const text = useText().error;
    return (
        <main className="grid min-h-svh animate-page-in place-content-center justify-items-center p-6 text-center">
            <BrandMark className="size-20" />
            <h1 className="m-0 mt-6 text-h2 font-semibold">{text.title}</h1>
            <p className="m-0 mt-3 max-w-md text-lede text-os-muted">{text.text}</p>
            <Button onClick={retry} className="mt-8">
                {text.retry}
            </Button>
        </main>
    );
}
