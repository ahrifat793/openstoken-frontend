import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from '@/components/layout/Brand';
import { buttonClass } from '@/components/ui';
import { readText } from '@/lib/server/preferences';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).notFound.title };
}

export default async function NotFound() {
    const text = (await readText()).notFound;
    return (
        <main className="grid min-h-svh animate-page-in place-content-center justify-items-center p-6 text-center">
            <BrandMark className="size-20" />
            <h1 className="m-0 mt-6 text-h2 font-semibold">{text.title}</h1>
            <p className="m-0 mt-3 max-w-md text-lede text-os-muted">{text.text}</p>
            <Link href="/" className={buttonClass('primary', 'md', 'mt-8')}>
                {text.home}
            </Link>
        </main>
    );
}
