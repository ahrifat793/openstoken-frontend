'use client';

import { MoreVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { SearchField } from '@/components/common/SearchField';
import { AppPage } from '@/components/layout/AppShell';
import {
    Avatar,
    Button,
    ConfirmDialog,
    DataTable,
    EmptyState,
    fieldClass,
    FilterTabs,
    Menu,
    Pagination,
    Pill,
    type Column,
} from '@/components/ui';
import { useDeleteRow } from '@/hooks/useDeleteRow';
import { useQuery } from '@/hooks/useQuery';
import { useSave } from '@/hooks/useSave';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import type { Department, Page, User, UserFilter } from '@/lib/types';
import { cn } from '@/lib/utils';
import { deleteUser, updateUser } from '../mutations';
import { UserDialog } from './UserDialog';

export function UserTable({
    users,
    filter,
    departments,
    canSetMenus,
}: {
    users: Page<User>;
    filter: UserFilter;
    departments: Department[];
    /** Whether this admin also has the menu permission page */
    canSetMenus: boolean;
}) {
    const router = useRouter();
    const lang = useLang();
    const { users: text, table, settings } = useText();
    const serverText = useServerText();
    const { setQuery, loading } = useQuery();
    const { save } = useSave();
    const [dialog, setDialog] = useState<{ user: User | null } | null>(null);
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const [searchBox, setSearchBox] = useState({ key: 0, value: filter.search });
    const removal = useDeleteRow<User>(
        (user) => deleteUser(user.id),
        (user) => table.deleted(user.full_name),
    );

    function clearFilters() {
        setSearchBox({ key: searchBox.key + 1, value: '' });
        setQuery({ search: undefined, status: undefined, role: undefined, page: undefined });
    }

    function onSaved(user: User, isNew: boolean) {
        setDialog(null);
        toast.success(isNew ? table.added(user.full_name) : table.saved);
        // The newest user is at the top of the list without filters
        if (isNew) clearFilters();
        router.refresh();
    }

    function toggle(user: User) {
        const isActive = user.status === 'active';
        save(() => updateUser(user.id, { status: isActive ? 'inactive' : 'active' }), {
            message: isActive ? text.madeInactive(user.full_name) : text.madeActive(user.full_name),
        });
    }

    const columns: Column<User>[] = [
        {
            id: 'user',
            header: text.user,
            width: 'minmax(0,2.4fr)',
            cell: (user) => (
                <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={user.full_name} src={user.photo_url ?? undefined} />
                    <div className="min-w-0">
                        <p className="m-0 truncate text-[15px] font-medium text-os-text">{user.full_name}</p>
                        <p className="m-0 truncate text-[13px]">{user.email}</p>
                    </div>
                </div>
            ),
        },
        { id: 'department', header: settings.profile.department, width: 'minmax(0,1fr)', cell: (user) => user.department?.short_name ?? '–' },
        { id: 'role', header: text.role, width: 'minmax(0,0.8fr)', cell: (user) => text.roles[user.role] },
        {
            id: 'status',
            header: text.status,
            width: 'minmax(0,1.2fr)',
            cell: (user) => (
                <>
                    <Pill tone={user.status === 'active' ? 'success' : 'quiet'}>{text.statuses[user.status]}</Pill>
                    {user.is_email_verified ? null : <span className="mt-1 block text-[12px]">{text.notConfirmed}</span>}
                </>
            ),
        },
        { id: 'joined', header: text.joined, width: 'minmax(0,1.2fr)', cell: (user) => formatDate(lang, user.joined_at), hideOnMobile: true },
        {
            id: 'actions',
            header: table.actions,
            hideHeader: true,
            width: '2.75rem',
            cell: (user) => (
                <Menu
                    label={table.actionsFor(user.full_name)}
                    trigger={<MoreVertical aria-hidden className="size-4" />}
                    onOpenChange={(open) => setOpenMenu(open ? user.id : null)}
                    items={[
                        { label: table.edit, onSelect: () => setDialog({ user }) },
                        ...(canSetMenus ? [{ label: text.menus, onSelect: () => router.push(`/app/menus?tab=users&user=${user.id}`) }] : []),
                        { label: user.status === 'active' ? text.makeInactive : text.makeActive, onSelect: () => toggle(user) },
                        { label: table.delete, danger: true, onSelect: () => removal.ask(user) },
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
                <Button size="sm" onClick={() => setDialog({ user: null })}>
                    {text.add}
                </Button>
            }
        >
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <FilterTabs
                    label={text.filterStatus}
                    value={filter.status ?? 'all'}
                    onChange={(status) => setQuery({ status: status === 'all' ? undefined : status, page: undefined })}
                    options={[
                        { value: 'all', label: table.all },
                        { value: 'active', label: text.statuses.active },
                        { value: 'inactive', label: text.statuses.inactive },
                    ]}
                />
                <div className="flex gap-3 max-sm:flex-col">
                    <select
                        aria-label={text.role}
                        value={filter.role ?? ''}
                        onChange={(event) => setQuery({ role: event.target.value, page: undefined })}
                        className={cn(fieldClass, 'sm:w-40')}
                    >
                        <option value="">{text.allRoles}</option>
                        <option value="student">{text.roles.student}</option>
                        <option value="admin">{text.roles.admin}</option>
                    </select>
                    <SearchField
                        key={searchBox.key}
                        label={text.search}
                        value={searchBox.value}
                        onSearch={(search) => setQuery({ search, page: undefined })}
                        className="sm:w-64"
                    />
                </div>
            </div>

            <div aria-busy={loading || undefined} className="transition-opacity aria-busy:opacity-60">
                {users.items.length ? (
                    <DataTable
                        label={text.title}
                        columns={columns}
                        rows={users.items}
                        leaving={removal.leaving}
                        raised={openMenu}
                        footer={
                            <Pagination
                                page={users.page}
                                perPage={users.size}
                                total={users.total}
                                noun={text.noun}
                                onChange={(page) => setQuery({ page: page > 1 ? String(page) : undefined })}
                            />
                        }
                    />
                ) : (
                    <EmptyState title={text.none} description={text.noneHint}>
                        <Button variant="secondary" onClick={clearFilters}>
                            {table.clear}
                        </Button>
                    </EmptyState>
                )}
            </div>

            <UserDialog
                open={dialog !== null}
                user={dialog?.user ?? null}
                departments={departments}
                onClose={() => setDialog(null)}
                onSaved={onSaved}
            />
            <ConfirmDialog
                open={removal.target !== null}
                onClose={removal.cancel}
                title={text.deleteTitle}
                description={removal.target ? text.deleteHint(removal.target.full_name) : ''}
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
