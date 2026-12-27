'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Swap } from '@/components/ui';
import { Brand, BrandMark } from './Brand';
import { LanguageToggle, ThemeToggle } from './Toggles';

/** The two-part page of sign in, registration and password reset */
export function AuthShell({
    brand,
    title,
    subtitle,
    step = 'form',
    children,
}: {
    brand: { eyebrow: string; headline: string; lede: string };
    title: string;
    subtitle: ReactNode;
    /** The step of the form; when it changes, the old step fades out and the new one comes */
    step?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid min-h-svh bg-os-bg text-os-text lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden bg-os-ink-surface lg:flex lg:flex-col lg:justify-center lg:p-[clamp(2.5rem,3vw,3.5rem)]">
                <BrandMark className="absolute -right-[14%] -bottom-[8%] aspect-square w-[88%] bg-os-on-media opacity-[0.16]" />
                <div
                    aria-hidden
                    className="absolute inset-0 bg-linear-160 from-os-ink-surface/92 via-os-ink-surface/50 via-55% to-os-brand/28"
                />
                <Link
                    href="/"
                    lang="en"
                    className="absolute top-[clamp(2.5rem,3vw,3.5rem)] left-[clamp(2.5rem,3vw,3.5rem)] z-10 font-display text-lg font-semibold tracking-tight text-os-on-media xl:text-xl"
                >
                    OPEN STOKEN AI
                </Link>
                <div className="relative z-10 w-full max-w-md animate-reveal">
                    <p className="m-0 font-mono text-[12px] tracking-[0.06em] text-os-on-media/70 uppercase">{brand.eyebrow}</p>
                    <h2 className="m-0 mt-3 font-display text-[clamp(1.65rem,2.6vw,2.25rem)] leading-[1.15] font-semibold tracking-[-0.03em] text-balance text-os-on-media lang-bn:leading-[1.35]">
                        {brand.headline}
                    </h2>
                    <p className="m-0 mt-4 leading-relaxed text-os-on-media/75">{brand.lede}</p>
                </div>
            </aside>

            <main className="relative flex flex-col justify-center px-[clamp(1rem,4vw,3rem)] py-[clamp(4.5rem,8svh,5rem)]">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,var(--os-brand-bg),transparent_55%)]"
                />
                <div className="absolute inset-x-[clamp(1rem,4vw,3rem)] top-4 flex items-center justify-between lg:justify-end">
                    <Link href="/" className="min-w-0 lg:hidden">
                        <Brand />
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                        <LanguageToggle />
                        <ThemeToggle />
                    </div>
                </div>
                <div className="relative mx-auto w-full max-w-sm animate-page-in md:max-w-md">
                    <Swap id={step}>
                        <h1 className="m-0 font-display text-[clamp(1.5rem,1.2vw+1.1rem,2.25rem)] leading-tight font-semibold tracking-[-0.03em] text-balance text-os-text">
                            {title}
                        </h1>
                        <p className="m-0 mt-4 mb-[clamp(1.25rem,4svh,2.5rem)] text-sm leading-relaxed text-pretty [overflow-wrap:anywhere] text-os-muted md:text-base">
                            {subtitle}
                        </p>
                        {children}
                    </Swap>
                </div>
            </main>
        </div>
    );
}

/** The line under a form, such as "Already have an account?" */
export function AuthSwitch({ children }: { children: ReactNode }) {
    return <p className="m-0 mt-6 text-center text-sm text-os-muted sm:mt-8">{children}</p>;
}
