import Link from 'next/link';
import { BrandMark } from '@/components/layout/Brand';
import { buttonClass } from '@/components/ui';
import { readText } from '@/lib/server/preferences';
import { cn } from '@/lib/utils';
import { container } from '../styles';

export async function Hero() {
    const { hero, createYourAccount } = (await readText()).home;
    return (
        <section className="overflow-hidden">
            <div
                className={cn(
                    container,
                    'grid items-center gap-12 py-[clamp(2.5rem,6svh,5rem)] lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10',
                )}
            >
                <div className="animate-reveal">
                    <h1 className="m-0 text-display font-semibold text-os-text">
                        {hero.title} <span className="text-os-brand">{hero.titleAccent}</span>
                    </h1>
                    <p className="m-0 mt-6 max-w-[34rem] text-lede text-os-text-soft">{hero.text}</p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                        <Link href="/register" className={buttonClass('primary', 'md', 'sm:h-12 sm:px-7')}>
                            {createYourAccount}
                        </Link>
                        <a href="#help" className={buttonClass('secondary', 'md', 'sm:h-12')}>
                            {hero.seeHow}
                        </a>
                    </div>
                </div>

                <div className="relative mx-auto w-full max-w-[25rem] animate-reveal pb-20 [animation-delay:120ms] lg:max-w-[31rem]">
                    <BrandMark className="aspect-square w-full" />
                    <figure className="absolute inset-x-0 bottom-0 m-0 grid gap-2.5" aria-label={hero.exampleLabel}>
                        <p className="m-0 ml-auto w-fit border border-os-brand bg-os-brand px-4 py-2.5 text-[15px] text-os-paper-ink">
                            {hero.exampleQuestion}
                        </p>
                        <p className="m-0 mr-6 border border-os-border-strong bg-os-card px-4 py-3 text-[15px] leading-relaxed text-os-text sm:mr-12">
                            {hero.exampleAnswer}
                        </p>
                    </figure>
                </div>
            </div>
        </section>
    );
}
