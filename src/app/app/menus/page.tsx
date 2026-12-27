import type { Metadata } from 'next';
import { AppPage } from '@/components/layout/AppShell';
import { NoAccess } from '@/components/layout/NoAccess';
import { MenuTabs } from '@/features/menus/components/MenuTabs';
import { getAllMenus, getChosenUser, getRoleMenus } from '@/features/menus/queries';
import { rowId, searchText, type SearchParams } from '@/lib/server/params';
import { readText } from '@/lib/server/preferences';
import { canOpen, getUsers } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).menus.title };
}

export default async function MenusPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await canOpen('menus'))) return <NoAccess />;
    const params = await searchParams;
    const search = searchText(params.search);
    const [text, menus, student, admin, users, chosen] = await Promise.all([
        readText(),
        getAllMenus(),
        getRoleMenus('student'),
        getRoleMenus('admin'),
        getUsers({ search }),
        getChosenUser(rowId(params.user)),
    ]);
    const roleMenus = { student: student.map((menu) => menu.id), admin: admin.map((menu) => menu.id) };
    return (
        <AppPage title={text.menus.title} subtitle={text.menus.subtitle}>
            <MenuTabs menus={menus} roleMenus={roleMenus} users={users} search={search} chosen={chosen} />
        </AppPage>
    );
}
