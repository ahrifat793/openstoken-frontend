'use client';

import {
    BookOpen,
    Bot,
    BriefcaseBusiness,
    ChartColumn,
    ChevronRight,
    Circle,
    Compass,
    LayoutDashboard,
    Library,
    ListChecks,
    Menu as MenuIcon,
    Settings,
    SquarePen,
    Users,
    type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Avatar, iconButtonClass, Menu, Skeleton } from '@/components/ui';
import { useLogout } from '@/hooks/useLogout';
import { usePresence } from '@/hooks/useMotion';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Menu as MenuInfo, Profile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Brand } from './Brand';
import { ThemeToggle } from './Toggles';

/** The icon names that FastAPI sends with the menus */
const ICONS: Record<string, LucideIcon> = {
    LayoutDashboard,
    Compass,
    ChartColumn,
    Bot,
    BriefcaseBusiness,
    BookOpen,
    Users,
    ListChecks,
    SquarePen,
    Library,
    Settings,
};

const ADMIN_MENUS = ['users', 'menus', 'manage-jobs', 'manage-resources'];

type Shell = {
    user: Pick<Profile, 'full_name' | 'email' | 'photo_url'>;
    collapsed: boolean;
    toggle: () => void;
    openMobile: () => void;
};
const ShellContext = createContext<Shell | null>(null);

/** The sidebar. It stays when the page changes, only the part inside is new. */
export function AppShell({ user, menus, children }: { user: Shell['user']; menus: MenuInfo[]; children: ReactNode }) {
    const pathname = usePathname();
    const text = useText().shell;
    const serverText = useServerText();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const overlay = usePresence(mobileOpen, 300);

    const groups = [
        { title: '', items: menus.filter((menu) => menu.slug !== 'settings' && !ADMIN_MENUS.includes(menu.slug)) },
        { title: text.admin, items: menus.filter((menu) => ADMIN_MENUS.includes(menu.slug)) },
        { title: text.account, items: menus.filter((menu) => menu.slug === 'settings') },
    ].filter((group) => group.items.length);

    useEffect(() => setMobileOpen(false), [pathname]);
    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setMobileOpen(false);
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    return (
        <ShellContext value={{ user, collapsed, toggle: () => setCollapsed(!collapsed), openMobile: () => setMobileOpen(true) }}>
            <div className="flex min-h-screen bg-os-bg text-os-text">
                {overlay.mounted ? (
                    <div
                        aria-hidden
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                            'fixed inset-0 z-40 bg-os-overlay transition-opacity duration-300 lg:hidden',
                            overlay.closing ? 'opacity-0' : 'animate-fade-in',
                        )}
                    />
                ) : null}

                <aside
                    className={cn(
                        'fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-os-sidebar-border bg-os-sidebar transition-all duration-300 ease-in-out',
                        collapsed && 'lg:w-[72px]',
                        mobileOpen ? 'translate-x-0' : 'max-lg:invisible max-lg:-translate-x-full',
                    )}
                >
                    <div className="flex h-16 shrink-0 items-center overflow-hidden border-b border-os-sidebar-border px-4">
                        <Link href="/app" className="min-w-0">
                            <Brand className={cn(collapsed && 'lg:sr-only')} />
                        </Link>
                    </div>

                    <nav aria-label={text.menu} className="flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto px-2.5 py-4">
                        {groups.map((group, index) => (
                            <div key={group.title} className="space-y-0.5">
                                {index > 0 ? <div aria-hidden className="mx-1 my-2 h-px bg-os-border-soft" /> : null}
                                {group.title ? (
                                    <p
                                        className={cn(
                                            'm-0 px-3 pt-2 pb-1 font-mono text-[11px] tracking-[0.08em] text-os-muted uppercase',
                                            collapsed && 'lg:sr-only',
                                        )}
                                    >
                                        {group.title}
                                    </p>
                                ) : null}
                                {group.items.map((menu) => {
                                    const Icon = ICONS[menu.icon] ?? Circle;
                                    const label = serverText(menu.name);
                                    const isActive = pathname === menu.path || pathname.startsWith(`${menu.path}/`);
                                    return (
                                        <Link
                                            key={menu.slug}
                                            href={menu.path}
                                            title={collapsed ? label : undefined}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={cn(
                                                'flex items-center gap-3 border-l-2 px-3 py-2.5 font-mono text-[12px] tracking-[0.06em] whitespace-nowrap uppercase transition focus-visible:-outline-offset-2',
                                                collapsed && 'lg:justify-center lg:px-0',
                                                isActive ? 'border-os-brand text-os-text' : 'border-transparent text-os-nav hover:text-os-text',
                                            )}
                                        >
                                            <Icon aria-hidden className="size-[18px] shrink-0" />
                                            <span className={cn('truncate', collapsed && 'lg:sr-only')}>{label}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        ))}
                    </nav>

                    <div
                        className={cn(
                            'flex items-center justify-between gap-2 border-t border-os-sidebar-border px-3.5 py-3',
                            collapsed && 'lg:justify-center',
                        )}
                    >
                        <span className={cn('truncate font-mono text-[11px] tracking-[0.06em] text-os-muted uppercase', collapsed && 'lg:sr-only')}>
                            {text.appearance}
                        </span>
                        <ThemeToggle inAccount />
                    </div>
                </aside>

                <div
                    className={cn(
                        'flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-300 ease-in-out',
                        collapsed ? 'lg:ml-[72px]' : 'lg:ml-[240px]',
                    )}
                >
                    {children}
                </div>
            </div>
        </ShellContext>
    );
}

/** The bar at the top: the name of the page on the left, buttons and the account on the right */
function TopBar({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
    const shell = useContext(ShellContext);
    if (!shell) throw new Error('AppPage must be used within AppShell');
    const { user, collapsed, toggle, openMobile } = shell;
    const router = useRouter();
    const { shell: text, auth } = useText();
    const { logout, busy } = useLogout();

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-os-border bg-os-bg px-4 sm:px-6 short:static">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={toggle}
                    aria-expanded={!collapsed}
                    aria-label={collapsed ? text.expand : text.collapse}
                    className={cn(iconButtonClass, 'max-lg:hidden')}
                >
                    <ChevronRight aria-hidden className={cn('size-4 transition-transform duration-300', !collapsed && 'rotate-180')} />
                </button>
                <button type="button" onClick={openMobile} aria-label={text.openMenu} className={cn(iconButtonClass, '-ml-2 border-transparent lg:hidden')}>
                    <MenuIcon aria-hidden className="size-5" />
                </button>
                <div className="min-w-0">{children}</div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {actions ? <div className="flex items-center gap-2 max-sm:hidden">{actions}</div> : null}
                <Menu
                    label={text.accountMenu}
                    trigger={<Avatar name={user.full_name} src={user.photo_url ?? undefined} />}
                    triggerClassName="block transition hover:opacity-90"
                    header={
                        <>
                            <p className="m-0 truncate text-sm text-os-text">{user.full_name}</p>
                            <p className="m-0 mt-1 truncate font-mono text-[11px] tracking-[0.04em] text-os-muted">{user.email}</p>
                        </>
                    }
                    items={[
                        { label: text.profile, onSelect: () => router.push('/app/settings') },
                        { label: busy ? auth.signingOut : auth.signOut, danger: true, disabled: busy, onSelect: logout },
                    ]}
                />
            </div>
        </header>
    );
}

/** Every page of the app goes in here: the top bar and the content */
export function AppPage({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
    return (
        <>
            <TopBar actions={actions}>
                <h1 className="m-0 truncate font-display text-lg leading-tight font-semibold tracking-tight text-os-text">{title}</h1>
                {subtitle ? <p className="m-0 truncate font-mono text-[11px] tracking-[0.06em] text-os-muted uppercase">{subtitle}</p> : null}
            </TopBar>
            <main className="min-w-0 flex-1 animate-page-in px-4 py-5 sm:px-6 sm:py-6">
                {actions ? <div className="mb-4 flex flex-wrap items-center gap-2 sm:hidden">{actions}</div> : null}
                {children}
            </main>
        </>
    );
}

/** The shape of a page while its data is on the way */
export function AppPageSkeleton() {
    const text = useText().ui;
    return (
        <>
            <TopBar>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2 h-3 w-48 max-w-full" />
            </TopBar>
            <main aria-busy="true" aria-label={text.loading} className="grid min-w-0 flex-1 content-start gap-4 px-4 py-5 sm:px-6 sm:py-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28 max-sm:hidden" />
                    <Skeleton className="h-28 max-sm:hidden" />
                </div>
                <Skeleton className="h-72" />
            </main>
        </>
    );
}
