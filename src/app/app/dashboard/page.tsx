import type { Metadata } from 'next';
import { BrandMark } from '@/components/layout/Brand';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { backendGet } from '@/lib/server/backend';
import { readText } from '@/lib/server/preferences';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).dashboard.title };
}

// The sidebar comes in sprint 4 and the real dashboard in sprint 8
export default async function DashboardPage() {
    const [text, profile] = await Promise.all([readText(), backendGet<{ full_name: string }>('/me')]);
    return (
        <main className="grid min-h-svh animate-page-in place-content-center justify-items-center gap-6 p-6 text-center">
            <BrandMark className="size-20" />
            <h1 className="m-0 text-h2 font-semibold">{text.dashboard.welcome(profile.full_name)}</h1>
            <LogoutButton />
        </main>
    );
}
