'use client';

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { useText } from '@/i18n/LanguageProvider';
import { cn, initials } from '@/lib/utils';
import { Button } from './Button';
import { Collapse, Skeleton, Swap } from './Feedback';
import { cardClass, eyebrowClass } from './styles';

/* ---------- Cards ---------- */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
    return <section className={cn(cardClass, 'min-w-0', className)}>{children}</section>;
}

/** The top of a card: a title and a line under it, with a link or button on the right */
export function CardHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-os-border px-4 py-3 sm:px-5">
            <div className="min-w-0 py-1">
                <h2 className="m-0 font-display text-[20px] font-semibold tracking-[-0.03em] text-os-text">{title}</h2>
                {sub ? <p className="m-0 mt-0.5 text-[13px] text-os-muted">{sub}</p> : null}
            </div>
            {children}
        </div>
    );
}

/** One number at a glance */
export function StatCard({ label, value, hint, progress }: { label: string; value: string; hint: string; progress?: number }) {
    return (
        <Card className="px-4 py-4 sm:px-5">
            <p className={eyebrowClass}>{label}</p>
            <p className="m-0 mt-2 font-display text-[28px] leading-none font-semibold tracking-[-0.03em] text-os-text">{value}</p>
            <p className="m-0 mt-2 text-[13px] text-os-muted">{hint}</p>
            {progress === undefined ? null : <ProgressBar value={progress} label={label} className="mt-3" />}
        </Card>
    );
}

/* ---------- Small parts ---------- */
export function Avatar({ name, src, className = 'size-9 text-[12px]' }: { name: string; src?: string; className?: string }) {
    return src ? (
        <img src={src} alt={name} className={cn('shrink-0 rounded-full bg-os-border-strong object-cover', className)} />
    ) : (
        <span
            aria-hidden
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full bg-os-border-strong font-sans font-medium tracking-normal text-os-text',
                className,
            )}
        >
            {initials(name)}
        </span>
    );
}

const pillTones = {
    success: 'border-os-success-border bg-os-success-bg text-os-success',
    danger: 'border-os-danger-border bg-os-danger-bg text-os-danger-soft',
    brand: 'border-os-brand-border bg-os-brand-bg text-os-brand-tint-text',
    neutral: 'border-os-border-strong bg-os-elevated text-os-text',
    quiet: 'border-os-border text-os-muted',
};

export function Pill({ tone = 'neutral', children }: { tone?: keyof typeof pillTones; children: ReactNode }) {
    return (
        <span
            className={cn(
                'inline-flex w-fit shrink-0 border px-2 py-0.5 font-mono text-[11px] tracking-[0.06em] whitespace-nowrap uppercase',
                pillTones[tone],
            )}
        >
            {children}
        </span>
    );
}

export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
    const percent = Math.max(0, Math.min(100, value));
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className={cn('h-1 w-full overflow-hidden bg-os-border-strong', className)}
        >
            <div className="h-full origin-left animate-grow-x bg-os-brand transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
    );
}

/* ---------- Bar chart: one series, the last bar is the strongest ---------- */
export function BarChart({
    points,
    max,
    label,
    format = String,
}: {
    points: { label: string; value: number }[];
    max: number;
    label: string;
    format?: (value: number) => string;
}) {
    const [active, setActive] = useState<number | null>(null);
    const last = points.length - 1;
    const shown = active ?? last;

    return (
        <figure className="m-0" aria-label={label}>
            <ul className="m-0 flex h-40 list-none items-end gap-1.5 border-b border-os-border-strong p-0 sm:gap-2" onMouseLeave={() => setActive(null)}>
                {points.map((point, index) => (
                    <li
                        key={point.label}
                        tabIndex={0}
                        aria-label={`${point.label}: ${format(point.value)}`}
                        onMouseEnter={() => setActive(index)}
                        onFocus={() => setActive(index)}
                        onBlur={() => setActive(null)}
                        className="relative flex h-full flex-1 flex-col justify-end"
                    >
                        {shown === index ? (
                            <span
                                className="absolute left-1/2 -translate-x-1/2 pb-1.5 font-mono text-[12px] whitespace-nowrap text-os-text tabular-nums"
                                style={{ bottom: `${(point.value / max) * 85}%` }}
                            >
                                {format(point.value)}
                            </span>
                        ) : null}
                        <span
                            className={cn(
                                'mx-auto w-full max-w-14 origin-bottom animate-grow-y transition-colors',
                                index === last ? 'bg-os-brand' : active === index ? 'bg-os-brand/70' : 'bg-os-brand/40',
                            )}
                            style={{ height: `${(point.value / max) * 85}%`, animationDelay: `${index * 45}ms` }}
                        />
                    </li>
                ))}
            </ul>
            <div aria-hidden className="mt-2 flex gap-1.5 sm:gap-2">
                {points.map((point, index) => (
                    <span key={point.label} className={cn(eyebrowClass, 'min-w-0 flex-1 text-center', shown === index && 'text-os-text')}>
                        {point.label}
                    </span>
                ))}
            </div>
        </figure>
    );
}

/* ---------- Tabs ---------- */
const tabClass =
    'h-11 shrink-0 border-b-2 border-transparent px-2 text-os-nav transition hover:text-os-text focus-visible:-outline-offset-2 sm:px-3';

/** Tabs that show different parts */
export function Tabs({
    label,
    tabs,
    value,
    onChange,
}: {
    label: string;
    tabs: { id: string; label: string; content: ReactNode }[];
    /** When given, the parent decides which tab is open */
    value?: string;
    onChange?: (id: string) => void;
}) {
    const base = useId();
    const [ownId, setOwnId] = useState(tabs[0]?.id);
    const activeId = value ?? ownId;
    const setActiveId = onChange ?? setOwnId;
    const list = useRef<HTMLDivElement>(null);
    const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
    if (!active) return null;

    function onKeyDown(event: KeyboardEvent) {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        const next = (tabs.indexOf(active!) + step + tabs.length) % tabs.length;
        setActiveId(tabs[next]!.id);
        list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
    }

    return (
        <div>
            <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-1 overflow-x-auto border-b border-os-border">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`${base}-${tab.id}`}
                        aria-controls={`${base}-panel`}
                        aria-selected={tab === active}
                        tabIndex={tab === active ? 0 : -1}
                        onClick={() => setActiveId(tab.id)}
                        className={cn(tabClass, 'aria-selected:border-os-brand aria-selected:text-os-text')}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${active.id}`} className="pt-5">
                <Swap id={active.id}>{active.content}</Swap>
            </div>
        </div>
    );
}

/** Tabs that filter one list, each with its count */
export function FilterTabs<T extends string>({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: { value: T; label: string; count?: number }[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={cn(tabClass, 'aria-pressed:border-os-brand aria-pressed:text-os-text')}
                >
                    {option.label}
                    {option.count === undefined ? null : <span className="ml-1 text-os-muted tabular-nums">{option.count}</span>}
                </button>
            ))}
        </div>
    );
}

/* ---------- Table ---------- */
export type Column<T> = {
    id: string;
    header: string;
    /** Width on big screens, such as "minmax(0,2fr)" or "7rem" */
    width: string;
    cell: (row: T) => ReactNode;
    /** Not shown on a phone */
    hideOnMobile?: boolean;
    /** The header is only for screen readers */
    hideHeader?: boolean;
};

/**
 * A table on big screens and a list on a phone, where the first column takes the full width.
 * The row with the id in "leaving" folds up; take it out of the data after EXIT_MS.
 */
export function DataTable<T extends { id: number }>({
    label,
    columns,
    rows,
    leaving,
    raised,
    footer,
}: {
    label: string;
    columns: Column<T>[];
    rows: T[];
    leaving?: number | null;
    /** The row with an open menu stays above the others */
    raised?: number | null;
    footer?: ReactNode;
}) {
    const grid = { '--cols': columns.map((column) => column.width).join(' ') } as CSSProperties;
    const gridClass = 'md:grid md:[grid-template-columns:var(--cols)] md:items-center md:gap-x-4';

    return (
        <div className={cardClass} style={grid}>
            <div role="table" aria-label={label}>
                <div role="rowgroup" className="hidden border-b border-os-border md:block">
                    <div role="row" className={cn(gridClass, 'px-6 py-3')}>
                        {columns.map((column) => (
                            <span key={column.id} role="columnheader" className={eyebrowClass}>
                                <span className={column.hideHeader ? 'sr-only' : undefined}>{column.header}</span>
                            </span>
                        ))}
                    </div>
                </div>
                <div role="rowgroup" className="divide-y divide-os-border-soft">
                    {rows.map((row) => (
                        <div key={row.id} role="presentation" className={cn('relative', raised === row.id && 'z-20')}>
                            <Collapse open={leaving !== row.id}>
                                <div
                                    role="row"
                                    className={cn(
                                        gridClass,
                                        'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 transition hover:bg-os-border-soft/60 sm:px-6',
                                    )}
                                >
                                    {columns.map((column, index) => (
                                        <div
                                            key={column.id}
                                            role="cell"
                                            className={cn(
                                                'min-w-0 text-[14px] text-os-muted',
                                                index === 0 && 'max-md:basis-full',
                                                index === columns.length - 1 && 'max-md:ml-auto',
                                                column.hideOnMobile && 'max-md:hidden',
                                            )}
                                        >
                                            {column.cell(row)}
                                        </div>
                                    ))}
                                </div>
                            </Collapse>
                        </div>
                    ))}
                </div>
            </div>
            {footer}
        </div>
    );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
    const text = useText().ui;
    return (
        <div aria-busy="true" aria-label={text.loading} className={cardClass}>
            <div className="hidden gap-4 border-b border-os-border px-6 py-3.5 md:flex">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="ml-auto h-3 w-14" />
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-14" />
            </div>
            <div className="divide-y divide-os-border-soft">
                {Array.from({ length: rows }, (_, i) => (
                    <div key={i} className="flex items-center gap-4 px-4 py-3.5 sm:px-6">
                        <Skeleton className="size-9 rounded-full" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-3.5 w-40 max-w-full" />
                            <Skeleton className="h-3 w-52 max-w-full" />
                        </div>
                        <Skeleton className="hidden h-3.5 w-24 md:block" />
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="size-9" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function Pagination({
    page,
    perPage,
    total,
    noun,
    onChange,
}: {
    page: number;
    perPage: number;
    total: number;
    noun: string;
    onChange: (page: number) => void;
}) {
    const text = useText().ui;
    const last = Math.max(1, Math.ceil(total / perPage));
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-os-border px-4 py-2 sm:px-6">
            <p className="m-0 py-3 text-[14px] text-os-muted tabular-nums">
                {text.pageRange(total === 0 ? 0 : (page - 1) * perPage + 1, Math.min(page * perPage, total), total, noun)}
            </p>
            {last > 1 ? (
                <div className="flex items-center gap-2">
                    <Button variant="ghost" className="px-3" disabled={page <= 1} onClick={() => onChange(page - 1)}>
                        ← {text.previous}
                    </Button>
                    <span className="font-mono text-[12px] tracking-[0.06em] text-os-muted uppercase">
                        {page} / {last}
                    </span>
                    <Button variant="ghost" className="px-3" disabled={page >= last} onClick={() => onChange(page + 1)}>
                        {text.next} →
                    </Button>
                </div>
            ) : null}
        </div>
    );
}
