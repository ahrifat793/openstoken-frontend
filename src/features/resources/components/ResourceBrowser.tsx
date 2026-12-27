'use client';

import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { FeaturedStar, PricePill, ResourceList } from '@/components/common/ResourceList';
import { SearchField } from '@/components/common/SearchField';
import { Button, Card, cardClass, CardHeader, EmptyState, fieldClass, FilterTabs, Swap } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Resource } from '@/lib/types';
import { cn, includesText } from '@/lib/utils';
import type { Category, SocialLink } from '../types';

const SHOWS = ['all', 'featured', 'free'] as const;
type Show = (typeof SHOWS)[number];

const passes = (item: Resource, show: Show) => show === 'all' || (show === 'free' ? item.is_free : item.is_featured);

export function ResourceBrowser({ resources, categories, links }: { resources: Resource[]; categories: Category[]; links: SocialLink[] }) {
    const { resources: text, table } = useText();
    const serverText = useServerText();
    const { params, setAddress } = useAddress();
    const search = params.get('search') ?? '';
    const category = categories.find((item) => String(item.id) === params.get('category'))?.id ?? null;
    const show = SHOWS.find((name) => name === params.get('show')) ?? 'all';
    const [searchBox, setSearchBox] = useState({ key: 0, value: search });

    const inCategory = resources.filter((item) => (!category || item.category.id === category) && includesText(search, item.title, item.source_name));
    const found = inCategory.filter((item) => passes(item, show));
    const featured = resources.filter((item) => item.is_featured);
    const options = [{ id: null, name: text.allCategories }, ...categories.map(({ id, name }) => ({ id, name: serverText(name) }))];
    const shows = { all: table.all, featured: text.featured, free: text.free };

    function clearFilters() {
        setAddress({ category: undefined, show: undefined, search: undefined });
        setSearchBox({ key: searchBox.key + 1, value: '' });
    }

    return (
        <div className="grid gap-6 sm:gap-8">
            {featured.length ? (
                <section>
                    <h2 className="m-0 mb-4 text-h3 font-semibold text-os-text">{text.featured}</h2>
                    <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                        {featured.map((item) => (
                            <li key={item.id} className="min-w-0">
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={cn(
                                        cardClass,
                                        'flex h-full min-h-40 flex-col justify-between gap-6 p-5 transition [overflow-wrap:anywhere] hover:border-os-border-stronger hover:bg-os-elevated',
                                    )}
                                >
                                    <span className="flex items-start justify-between gap-4">
                                        <span className="min-w-0 font-display text-[20px] leading-tight font-semibold tracking-[-0.03em] text-os-text">
                                            {item.title}
                                        </span>
                                        <FeaturedStar />
                                    </span>
                                    <span className="flex items-center justify-between gap-3 text-[14px] text-os-muted">
                                        <span className="min-w-0">{item.source_name}</span>
                                        <PricePill isFree={item.is_free} />
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            <section className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
                <div className="min-w-0">
                    <h2 className="m-0 mb-3 text-h3 font-semibold text-os-text lg:mb-4">{text.browse}</h2>
                    <select
                        aria-label={text.category}
                        value={category ?? ''}
                        onChange={(event) => setAddress({ category: event.target.value })}
                        className={cn(fieldClass, 'lg:hidden')}
                    >
                        {options.map(({ id, name }) => (
                            <option key={id} value={id ?? ''}>
                                {name}
                            </option>
                        ))}
                    </select>
                    <div role="group" aria-label={text.category} className="max-lg:hidden">
                        {options.map(({ id, name }) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={category === id}
                                onClick={() => setAddress({ category: id ? String(id) : undefined })}
                                className="flex w-full items-baseline justify-between gap-3 border-l-2 border-os-border py-2.5 pl-4 text-left text-os-nav transition hover:text-os-text aria-pressed:border-os-brand aria-pressed:text-os-text"
                            >
                                {name}
                                <span className="text-os-muted tabular-nums">
                                    {id ? resources.filter((item) => item.category.id === id).length : resources.length}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="min-w-0">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <FilterTabs
                            label={text.show}
                            value={show}
                            onChange={(next) => setAddress({ show: next === 'all' ? undefined : next })}
                            options={SHOWS.map((value) => ({
                                value,
                                label: shows[value],
                                count: inCategory.filter((item) => passes(item, value)).length,
                            }))}
                        />
                        <SearchField
                            key={searchBox.key}
                            label={text.search}
                            value={searchBox.value}
                            onSearch={(next) => setAddress({ search: next })}
                            className="sm:w-64"
                        />
                    </div>
                    <Swap id={found.length ? `${category}-${show}` : 'empty'}>
                        {found.length ? (
                            <>
                                <ResourceList items={found} />
                                <p className="m-0 mt-3 text-[13px] text-os-muted">{text.count(found.length)}</p>
                            </>
                        ) : resources.length ? (
                            <EmptyState title={text.none} description={text.noneHint}>
                                <Button variant="secondary" onClick={clearFilters}>
                                    {table.clear}
                                </Button>
                            </EmptyState>
                        ) : (
                            <EmptyState title={text.empty} description={text.emptyHint} />
                        )}
                    </Swap>
                </div>
            </section>

            {links.length ? (
                <Card>
                    <CardHeader title={text.follow} sub={text.followHint} />
                    <ul className="m-0 grid list-none p-0 sm:grid-cols-2 sm:divide-x sm:divide-os-border-soft">
                        {links.map((link) => (
                            <li key={link.platform} className="sm:only:col-span-2">
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="group flex items-center justify-between gap-4 px-4 py-4 text-[15px] font-medium text-os-text transition hover:bg-os-border-soft/60 sm:px-5"
                                >
                                    {link.platform}
                                    <ArrowUpRight
                                        role="img"
                                        aria-label={text.newTab}
                                        className="size-4 text-os-muted transition group-hover:text-os-brand"
                                    />
                                </a>
                            </li>
                        ))}
                    </ul>
                </Card>
            ) : null}
        </div>
    );
}
