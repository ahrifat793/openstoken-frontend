'use client';

import { MoreVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { SearchField } from '@/components/common/SearchField';
import { AppPage } from '@/components/layout/AppShell';
import { Button, ConfirmDialog, DataTable, EmptyState, FilterTabs, Menu, Pagination, Pill, Swap, type Column } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useDeleteRow } from '@/hooks/useDeleteRow';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { includesText, pageOf } from '@/lib/utils';
import { deleteJob } from '../mutations';
import type { Job } from '../types';
import { JobDialog } from './JobDialog';

const FILTERS = ['all', 'job', 'internship', 'expired'] as const;
type Filter = (typeof FILTERS)[number];

const passes = (job: Job, filter: Filter) => filter === 'all' || (filter === 'expired' ? !job.is_open : job.type === filter);

export function ManageJobs({ jobs }: { jobs: Job[] }) {
    const router = useRouter();
    const lang = useLang();
    const { jobs: common, table } = useText();
    const text = common.manage;
    const { params, setAddress } = useAddress();
    const search = params.get('search') ?? '';
    const filter = FILTERS.find((name) => name === params.get('filter')) ?? 'all';
    const [searchBox, setSearchBox] = useState({ key: 0, value: search });
    const [dialog, setDialog] = useState<{ job: Job | null } | null>(null);
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const removal = useDeleteRow<Job>(
        (job) => deleteJob(job.id),
        (job) => table.deleted(job.title),
    );

    const matching = jobs.filter((job) => includesText(search, job.title, job.company));
    const found = matching.filter((job) => passes(job, filter));
    const shown = pageOf(found, params.get('page'));
    const filters = { all: table.all, job: common.jobs, internship: common.internships, expired: text.expired };

    function clearFilters() {
        setAddress({ filter: undefined, search: undefined, page: undefined });
        setSearchBox({ key: searchBox.key + 1, value: '' });
    }

    function onSaved(job: Job, isNew: boolean) {
        setDialog(null);
        toast.success(isNew ? table.added(job.title) : table.saved);
        // The newest one is at the top of the list without filters
        if (isNew) clearFilters();
        router.refresh();
    }

    const columns: Column<Job>[] = [
        {
            id: 'title',
            header: text.opening,
            width: 'minmax(0,2.2fr)',
            cell: (job) => (
                <div className="[overflow-wrap:anywhere]">
                    <p className="m-0 text-[15px] font-medium text-os-text">{job.title}</p>
                    <p className="m-0 text-[13px]">{job.company}</p>
                </div>
            ),
        },
        { id: 'type', header: common.type, width: 'minmax(0,1fr)', cell: (job) => common.types[job.type] },
        { id: 'deadline', header: text.lastDate, width: 'minmax(0,1.2fr)', cell: (job) => formatDate(lang, job.deadline) },
        {
            id: 'status',
            header: text.status,
            width: '7rem',
            cell: (job) => <Pill tone={job.is_open ? 'success' : 'quiet'}>{job.is_open ? text.open : text.expired}</Pill>,
        },
        {
            id: 'actions',
            header: table.actions,
            hideHeader: true,
            width: '2.75rem',
            cell: (job) => (
                <Menu
                    label={table.actionsFor(`${job.title}, ${job.company}`)}
                    trigger={<MoreVertical aria-hidden className="size-4" />}
                    onOpenChange={(open) => setOpenMenu(open ? job.id : null)}
                    items={[
                        { label: table.edit, onSelect: () => setDialog({ job }) },
                        { label: table.openLink, onSelect: () => window.open(job.apply_url, '_blank', 'noreferrer') },
                        { label: table.delete, danger: true, onSelect: () => removal.ask(job) },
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
                <Button size="sm" onClick={() => setDialog({ job: null })}>
                    {text.add}
                </Button>
            }
        >
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <FilterTabs
                    label={text.filter}
                    value={filter}
                    onChange={(next) => setAddress({ filter: next === 'all' ? undefined : next, page: undefined })}
                    options={FILTERS.map((value) => ({
                        value,
                        label: filters[value],
                        count: matching.filter((job) => passes(job, value)).length,
                    }))}
                />
                <SearchField
                    key={searchBox.key}
                    label={common.search}
                    value={searchBox.value}
                    onSearch={(next) => setAddress({ search: next, page: undefined })}
                    className="md:w-72"
                />
            </div>

            <Swap id={found.length ? `${filter}-${shown.page}` : 'empty'}>
                {found.length ? (
                    <DataTable
                        label={text.title}
                        columns={columns}
                        rows={shown.rows}
                        leaving={removal.leaving}
                        raised={openMenu}
                        footer={<Pagination page={shown.page} perPage={shown.perPage} total={found.length} noun={text.noun} onChange={(page) => setAddress({ page: String(page) })} />}
                    />
                ) : jobs.length ? (
                    <EmptyState title={common.none} description={common.noneHint}>
                        <Button variant="secondary" onClick={clearFilters}>
                            {table.clear}
                        </Button>
                    </EmptyState>
                ) : (
                    <EmptyState title={common.empty} description={text.emptyHint}>
                        <Button onClick={() => setDialog({ job: null })}>{text.add}</Button>
                    </EmptyState>
                )}
            </Swap>

            <JobDialog open={dialog !== null} job={dialog?.job ?? null} onClose={() => setDialog(null)} onSaved={onSaved} />
            <ConfirmDialog
                open={removal.target !== null}
                onClose={removal.cancel}
                title={text.deleteTitle}
                description={removal.target ? text.deleteHint(removal.target.title, removal.target.company) : ''}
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
