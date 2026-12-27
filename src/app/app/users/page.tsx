import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { UserTable } from '@/features/users/components/UserTable';
import { oneOf, pageNumber, searchText, type SearchParams } from '@/lib/server/params';
import { readText } from '@/lib/server/preferences';
import { canOpen, getDepartments, getUsers } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).users.title };
}

export default async function UsersPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await canOpen('users'))) return <NoAccess />;
    const params = await searchParams;
    const filter = {
        search: searchText(params.search),
        role: oneOf(params.role, ['student', 'admin']),
        status: oneOf(params.status, ['active', 'inactive']),
        page: pageNumber(params.page),
    };
    const [users, departments, canSetMenus] = await Promise.all([getUsers(filter), getDepartments(), canOpen('menus')]);
    // For example when the only user on the last page was deleted
    const lastPage = Math.max(1, Math.ceil(users.total / users.size));
    if (users.page > lastPage) {
        const { role = '', status = '', search } = filter;
        redirect(`/app/users?${new URLSearchParams({ search, role, status, page: String(lastPage) })}`);
    }
    return <UserTable users={users} filter={filter} departments={departments} canSetMenus={canSetMenus} />;
}
