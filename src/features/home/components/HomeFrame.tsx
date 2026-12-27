import Link from 'next/link';
import { Brand } from '@/components/layout/Brand';
import { LanguageToggle, ThemeToggle } from '@/components/layout/Toggles';
import { buttonClass, inlineLinkClass } from '@/components/ui';
import { readText } from '@/lib/server/preferences';
import { cn } from '@/lib/utils';
import { container } from '../styles';

export async function HomeHeader() {
    const text = (await readText()).home;
    const links = [
        ['#help', text.nav.help],
        ['#start', text.nav.start],
        ['#questions', text.nav.questions],
    ] as const;

    return (
        <header className="sticky top-0 z-30 border-b border-os-border bg-os-bg">
            <div className={cn(container, 'flex h-16 items-center justify-between gap-4')}>
                <Link href="/" className="min-w-0">
                    <Brand className="max-[24rem]:sr-only" />
                </Link>
                <nav aria-label={text.nav.label} className="flex shrink-0 items-center gap-2 sm:gap-5">
                    {links.map(([href, label]) => (
                        <a
                            key={href}
                            href={href}
                            className="font-mono text-[12px] tracking-[0.06em] text-os-nav uppercase transition hover:text-os-text max-lg:hidden"
                        >
                            {label}
                        </a>
                    ))}
                    <LanguageToggle />
                    <ThemeToggle />
                    <Link href="/login" className={inlineLinkClass}>
                        {text.signIn}
                    </Link>
                    <Link href="/register" className={buttonClass('primary', 'sm', 'max-sm:hidden')}>
                        {text.createAccount}
                    </Link>
                </nav>
            </div>
        </header>
    );
}

export async function HomeFooter() {
    const text = (await readText()).home;
    return (
        <footer className="border-t border-os-border">
            <div className={cn(container, 'flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between')}>
                <Brand />
                <p className="m-0 text-[14px] text-os-muted">{text.footer}</p>
            </div>
        </footer>
    );
}
