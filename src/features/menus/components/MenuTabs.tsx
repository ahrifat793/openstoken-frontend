'use client';

import { Tabs } from '@/components/ui';
import { useTabParam } from '@/hooks/useTabParam';
import { useText } from '@/i18n/LanguageProvider';
import type { Page, Role, User } from '@/lib/types';
import type { ChosenUser, MenuInfo } from '../types';
import { MenuList } from './MenuList';
import { RoleMenus } from './RoleMenus';
import { UserMenus } from './UserMenus';

export function MenuTabs({
    menus,
    roleMenus,
    users,
    search,
    chosen,
}: {
    menus: MenuInfo[];
    /** The ids of the menus of each role */
    roleMenus: Record<Role, number[]>;
    users: Page<User>;
    search: string;
    chosen: ChosenUser | null;
}) {
    const text = useText().menus;
    const [tab, setTab] = useTabParam('list');
    return (
        <div className="max-w-5xl">
            <Tabs
                label={text.title}
                value={tab}
                onChange={setTab}
                tabs={[
                    { id: 'list', label: text.list.tab, content: <MenuList menus={menus} /> },
                    { id: 'roles', label: text.roles.tab, content: <RoleMenus menus={menus} roleMenus={roleMenus} /> },
                    { id: 'users', label: text.users.tab, content: <UserMenus users={users} search={search} chosen={chosen} /> },
                ]}
            />
        </div>
    );
}
