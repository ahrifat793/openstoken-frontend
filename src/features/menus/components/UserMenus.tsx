'use client';

import { useOptimistic } from 'react';
import { SearchField } from '@/components/common/SearchField';
import { Avatar, Button, Card, CardHeader, EmptyState, Pill, Swap, Switch } from '@/components/ui';
import { useQuery } from '@/hooks/useQuery';
import { useSave } from '@/hooks/useSave';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { groupOf } from '@/lib/menus';
import type { Page, User } from '@/lib/types';
import { isLocked } from '../locked';
import { saveUserMenus } from '../mutations';
import type { ChosenUser, UserMenu } from '../types';

/** The menus of one user, when they should be different from the role */
export function UserMenus({ users, search, chosen }: { users: Page<User>; search: string; chosen: ChosenUser | null }) {
    const { menus, users: usersText } = useText();
    const text = menus.users;
    const { setQuery, loading } = useQuery();

    return (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
            <Card>
                <div className="border-b border-os-border p-3">
                    <SearchField label={usersText.search} value={search} onSearch={(next) => setQuery({ search: next })} />
                </div>
                <ul
                    aria-busy={loading || undefined}
                    className="m-0 max-h-64 list-none overflow-y-auto p-0 transition-opacity aria-busy:opacity-60 lg:max-h-[32rem]"
                >
                    {users.items.map((user) => (
                        <li key={user.id}>
                            <button
                                type="button"
                                aria-pressed={user.id === chosen?.user.id}
                                onClick={() => setQuery({ user: String(user.id) })}
                                className="flex w-full items-center gap-3 border-l-2 border-transparent px-4 py-3 text-left transition hover:bg-os-border-soft/60 focus-visible:-outline-offset-2 aria-pressed:border-os-brand aria-pressed:bg-os-elevated"
                            >
                                <Avatar name={user.full_name} src={user.photo_url ?? undefined} />
                                <span className="min-w-0 font-sans tracking-normal normal-case">
                                    <span className="block truncate text-[15px] font-medium text-os-text">{user.full_name}</span>
                                    <span className="block truncate text-[13px] text-os-muted">
                                        {usersText.roles[user.role]} · {user.email}
                                    </span>
                                </span>
                            </button>
                        </li>
                    ))}
                    {users.items.length ? null : <li className="px-4 py-6 text-[14px] text-os-muted">{usersText.none}</li>}
                    {users.total > users.items.length ? <li className="px-4 py-3 text-[13px] text-os-muted">{text.more}</li> : null}
                </ul>
            </Card>

            {chosen ? <ChosenMenus key={chosen.user.id} chosen={chosen} /> : <EmptyState title={text.choose} description={text.chooseHint} />}
        </div>
    );
}

function ChosenMenus({ chosen: { user, menus } }: { chosen: ChosenUser }) {
    const text = useText().menus.users;
    const serverText = useServerText();
    const { save } = useSave();
    const [shown, setShown] = useOptimistic(menus);
    const possible = shown.filter((menu) => user.role === 'admin' || groupOf(menu.slug) !== 'admin');
    const isDifferent = shown.some((menu) => menu.is_allowed !== menu.is_default);

    function change(next: UserMenu[]) {
        save(() => saveUserMenus(user.id, next), { show: () => setShown(next) });
    }

    return (
        <Card>
            <CardHeader title={user.full_name} sub={isDifferent ? text.different : text.same}>
                {isDifferent ? (
                    <Button variant="secondary" size="sm" onClick={() => change(shown.map((menu) => ({ ...menu, is_allowed: menu.is_default })))}>
                        {text.useDefault}
                    </Button>
                ) : null}
            </CardHeader>
            <Swap id={String(user.id)}>
                <ul className="m-0 list-none divide-y divide-os-border-soft px-4 py-0 sm:px-5">
                    {possible.map((menu) => (
                        <li key={menu.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-[15px] text-os-text">
                                {serverText(menu.name)}
                                {menu.is_allowed === menu.is_default ? null : (
                                    <Pill tone={menu.is_allowed ? 'success' : 'danger'}>{menu.is_allowed ? text.added : text.removed}</Pill>
                                )}
                                {menu.is_active ? null : <Pill tone="quiet">{text.off}</Pill>}
                            </p>
                            <Switch
                                label=""
                                name={serverText(menu.name)}
                                checked={menu.is_allowed}
                                disabled={isLocked(user.role, menu.slug)}
                                onChange={(is_allowed) => change(shown.map((item) => (item === menu ? { ...item, is_allowed } : item)))}
                            />
                        </li>
                    ))}
                </ul>
            </Swap>
        </Card>
    );
}
