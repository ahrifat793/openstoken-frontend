'use client';

import { ArrowUpRight, Star } from 'lucide-react';
import { Pill } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Resource } from '@/lib/types';

/** Links to learn from. Each one opens on its own website in a new tab. */
export function ResourceList({ items }: { items: Resource[] }) {
    const { resources: text } = useText();
    const serverText = useServerText();
    return (
        <ul className="m-0 list-none divide-y divide-os-border-soft border border-os-border bg-os-card p-0">
            {items.map((item) => (
                <li key={item.id}>
                    <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center gap-4 px-4 py-4 transition hover:bg-os-border-soft/60 sm:px-5"
                    >
                        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                            <span className="flex items-center gap-2 text-[15px] font-medium text-os-text">
                                {item.title}
                                {item.is_featured ? <FeaturedStar /> : null}
                            </span>
                            {item.description ? <span className="mt-0.5 line-clamp-2 text-[14px] text-os-muted">{item.description}</span> : null}
                            <span className="mt-0.5 block text-[13px] text-os-muted">
                                {[item.source_name, serverText(item.category.name)].filter(Boolean).join(' · ')}
                            </span>
                        </span>
                        <PricePill isFree={item.is_free} />
                        <ArrowUpRight
                            role="img"
                            aria-label={text.newTab}
                            className="size-4 shrink-0 text-os-muted transition group-hover:text-os-brand"
                        />
                    </a>
                </li>
            ))}
        </ul>
    );
}

export function FeaturedStar() {
    return <Star role="img" aria-label={useText().resources.featured} className="size-4 shrink-0 fill-os-brand text-os-brand" />;
}

export function PricePill({ isFree }: { isFree: boolean }) {
    const { resources: text } = useText();
    return <Pill tone={isFree ? 'success' : 'quiet'}>{isFree ? text.free : text.paid}</Pill>;
}
