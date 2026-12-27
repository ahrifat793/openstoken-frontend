'use client';

import { CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { useInViewOnce } from '@/hooks/useMotion';
import { useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import { cardClass, eyebrowClass } from './styles';

/* ---------- Loading ---------- */
export function Spinner({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            className={cn('size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent', className)}
        />
    );
}

/** Keeps the place of data that is still loading. Give it the real size, so the page does not jump. */
export function Skeleton({ className }: { className?: string }) {
    return <div aria-hidden className={cn('animate-pulse rounded-none bg-os-border-soft', className)} />;
}

/** While AI is writing an answer */
export function Thinking({ label }: { label?: string }) {
    const text = useText().ui;
    return (
        <span role="status" className="inline-flex items-center gap-2.5">
            <span aria-hidden className="flex gap-1">
                {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-thinking bg-os-brand" style={{ animationDelay: `${i * 140}ms` }} />
                ))}
            </span>
            <span className={eyebrowClass}>{label ?? text.thinking}</span>
        </span>
    );
}

/** The 2px bar at the very top while a page loads */
export function RouteProgress({ active }: { active: boolean }) {
    return (
        <div
            aria-hidden
            className={cn(
                'pointer-events-none fixed inset-x-0 top-0 z-[200] h-0.5 overflow-hidden transition-opacity duration-300',
                active ? 'opacity-100' : 'opacity-0',
            )}
        >
            <div className="h-full w-1/2 animate-route-progress bg-os-brand" />
        </div>
    );
}

/* ---------- Notices ---------- */
const alertTones: Record<'error' | 'success' | 'info', { className: string; Icon: LucideIcon }> = {
    error: { className: 'border-os-danger-border bg-os-danger-bg text-os-danger-soft', Icon: CircleAlert },
    success: { className: 'border-os-success-border bg-os-success-bg text-os-success', Icon: CircleCheck },
    info: { className: 'border-os-brand-border bg-os-brand-bg text-os-text', Icon: Info },
};

export function Alert({ tone = 'info', className, children }: { tone?: keyof typeof alertTones; className?: string; children: ReactNode }) {
    const { className: toneClass, Icon } = alertTones[tone];
    return (
        <div
            role={tone === 'error' ? 'alert' : 'status'}
            className={cn('flex animate-rise-in items-start gap-2.5 border px-3.5 py-2.5 text-[14px]', toneClass, className)}
        >
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}

export function EmptyState({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
    return (
        <div className={cn(cardClass, 'px-6 py-12 text-center')}>
            <p className="m-0 text-[15px] font-medium text-os-text">{title}</p>
            {description ? <p className="m-0 mx-auto mt-1 max-w-md text-[14px] text-os-muted">{description}</p> : null}
            {children ? <div className="mt-4 flex justify-center gap-2.5">{children}</div> : null}
        </div>
    );
}

export function ToastHost() {
    const text = useText().ui;
    return (
        <Toaster
            containerAriaLabel={text.notifications}
            position="bottom-center"
            closeButton
            toastOptions={{
                duration: 4200,
                closeButtonAriaLabel: text.close,
                classNames: {
                    toast: '!rounded-none !border !px-4 !py-3 !font-mono !text-xs !tracking-[0.04em] !uppercase !shadow-none !border-os-border !bg-os-card !text-os-text',
                    // The card colour under the see-through colour, so the page behind does not show
                    error: '!border-os-danger-border !text-os-danger-soft !bg-[linear-gradient(var(--os-danger-bg),var(--os-danger-bg)),linear-gradient(var(--os-card),var(--os-card))]',
                    success:
                        '!border-os-success-border !text-os-success !bg-[linear-gradient(var(--os-success-bg),var(--os-success-bg)),linear-gradient(var(--os-card),var(--os-card))]',
                    closeButton: '!border-os-border !bg-os-elevated !text-os-muted',
                },
            }}
        />
    );
}

/* ---------- Motion ---------- */

/** Rises from below when it is scrolled into view */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
    const { ref, inView } = useInViewOnce<HTMLDivElement>();
    return (
        <div ref={ref} className={cn(inView ? 'animate-reveal' : 'opacity-0', className)}>
            {children}
        </div>
    );
}

/** When the id changes, the old part fades out and then the new one comes. For tabs, form steps and skeletons. */
export function Swap({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
    const [shownId, setShownId] = useState(id);
    const last = useRef(children);
    const leaving = shownId !== id;
    if (!leaving) last.current = children;

    useEffect(() => {
        if (!leaving) return;
        const timer = setTimeout(() => setShownId(id), 140);
        return () => clearTimeout(timer);
    }, [id, leaving]);

    return (
        <div key={shownId} className={cn(leaving ? 'pointer-events-none animate-page-out' : 'animate-page-in', className)}>
            {last.current}
        </div>
    );
}

/** Opens and closes with its height, to show more or to remove a row */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
    return (
        <div
            inert={!open}
            className={cn(
                'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
            )}
        >
            <div className={cn('min-h-0 min-w-0', !open && 'overflow-hidden')}>{children}</div>
        </div>
    );
}
