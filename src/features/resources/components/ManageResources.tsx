'use client';

import { MoreVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { FeaturedStar, PricePill } from '@/components/common/ResourceList';
import { SearchField } from '@/components/common/SearchField';
import { AppPage } from '@/components/layout/AppShell';
import { Button, ConfirmDialog, DataTable, EmptyState, fieldClass, Menu, Pagination, Swap, type Column } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useDeleteRow } from '@/hooks/useDeleteRow';
import { useSave } from '@/hooks/useSave';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Resource } from '@/lib/types';
import { cn, includesText, pageOf } from '@/lib/utils';
import { deleteResource, updateResource } from '../mutations';
import type { Category } from '../types';
import { ResourceDialog } from './ResourceDialog';

export function ManageResources({ resources, categories }: { resources: Resource[]; categories: Category[] }) {
    const router = useRouter();
    const { resources: common, table } = useText();
    const text = common.manage;
    const serverText = useServerText();
    const { save } = useSave();
    const { params, setAddress } = useAddress();
    const search = params.get('search') ?? '';
    const category = String(categories.find((item) => String(item.id) === params.get('category'))?.id ?? '');
    const [searchBox, setSearchBox] = useState({ key: 0, value: search });
    const [dialog, setDialog] = useState<{ resource: Resource | null } | null>(null);
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const removal = useDeleteRow<Resource>(
        (resource) => deleteResource(resource.id),
        (resource) => table.deleted(resource.title),
    );

    const inCategory = (id: string) => resources.filter((item) => !id || String(item.category.id) === id);
    const found = inCategory(category).filter((item) => includesText(search, item.title, item.source_name));
    const shown = pageOf(found, params.get('page'));

    function clearFilters() {
        setAddress({ category: undefined, search: undefined, page: undefined });
        setSearchBox({ key: searchBox.key + 1, value: '' });
    }

    function onSaved(resource: Resource, isNew: boolean) {
        setDialog(null);
        toast.success(isNew ? table.added(resource.title) : table.saved);
        // So the new one is in the list
        if (isNew) clearFilters();
        router.refresh();
    }

    function toggleStar(resource: Resource) {
        save(() => updateResource(resource.id, { is_featured: !resource.is_featured }), {
            message: resource.is_featured ? text.starRemoved : text.starAdded,
        });
    }

    const columns: Column<Resource>[] = [
        {
            id: 'title',
            header: text.resource,
            width: 'minmax(0,2fr)',
            cell: (item) => (
                <div className="[overflow-wrap:anywhere]">
                    <p className="m-0 flex items-center gap-2 text-[15px] font-medium text-os-text">
                        {item.title}
                        {item.is_featured ? <FeaturedStar /> : null}
                    </p>
                    <p className="m-0 text-[13px]">{item.source_name}</p>
                </div>
            ),
        },
        { id: 'category', header: common.category, width: 'minmax(0,1.4fr)', cell: (item) => serverText(item.category.name) },
        { id: 'price', header: text.price, width: '6rem', cell: (item) => <PricePill isFree={item.is_free} /> },
        {
            id: 'actions',
            header: table.actions,
            hideHeader: true,
            width: '2.75rem',
            cell: (item) => (
                <Menu
                    label={table.actionsFor(item.title)}
                    trigger={<MoreVertical aria-hidden className="size-4" />}
                    onOpenChange={(open) => setOpenMenu(open ? item.id : null)}
                    items={[
                        { label: table.edit, onSelect: () => setDialog({ resource: item }) },
                        { label: item.is_featured ? text.removeStar : text.addStar, onSelect: () => toggleStar(item) },
                        { label: table.openLink, onSelect: () => window.open(item.url, '_blank', 'noreferrer') },
                        { label: table.delete, danger: true, onSelect: () => removal.ask(item) },
                    ]}
                />
            ),
        },
    ];

    return (
        <AppPage
            title={text.title}
            subtitle={text.subtitle}
            actions={
                <Button size="sm" onClick={() => setDialog({ resource: null })}>
                    {text.add}
                </Button>
            }
        >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
                <select
                    aria-label={common.category}
                    value={category}
                    onChange={(event) => setAddress({ category: event.target.value, page: undefined })}
                    className={cn(fieldClass, 'sm:w-72')}
                >
                    {[{ id: '', name: common.allCategories }, ...categories].map(({ id, name }) => (
                        <option key={id} value={id}>
                            {serverText(name)} ({inCategory(String(id)).length})
                        </option>
                    ))}
                </select>
                <SearchField
                    key={searchBox.key}
                    label={text.search}
                    value={searchBox.value}
                    onSearch={(next) => setAddress({ search: next, page: undefined })}
                    className="sm:w-72"
                />
            </div>

            <Swap id={found.length ? `${category}-${shown.page}` : 'empty'}>
                {found.length ? (
                    <DataTable
                        label={text.title}
                        columns={columns}
                        rows={shown.rows}
                        leaving={removal.leaving}
                        raised={openMenu}
                        footer={<Pagination page={shown.page} perPage={shown.perPage} total={found.length} noun={text.noun} onChange={(page) => setAddress({ page: String(page) })} />}
                    />
                ) : resources.length ? (
                    <EmptyState title={common.none} description={common.noneHint}>
                        <Button variant="secondary" onClick={clearFilters}>
                            {table.clear}
                        </Button>
                    </EmptyState>
                ) : (
                    <EmptyState title={common.empty} description={text.emptyHint}>
                        <Button onClick={() => setDialog({ resource: null })}>{text.add}</Button>
                    </EmptyState>
                )}
            </Swap>

            <ResourceDialog
                open={dialog !== null}
                resource={dialog?.resource ?? null}
                categories={categories}
                onClose={() => setDialog(null)}
                onSaved={onSaved}
            />
            <ConfirmDialog
                open={removal.target !== null}
                onClose={removal.cancel}
                title={text.deleteTitle}
                description={removal.target ? text.deleteHint(removal.target.title) : ''}
                confirmLabel={table.delete}
                cancelLabel={table.keep}
                busyLabel={table.deleting}
                danger
                busy={removal.busy}
                onConfirm={() => void removal.confirm()}
            />
        </AppPage>
    );
}
