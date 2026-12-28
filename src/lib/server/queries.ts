import 'server-only';
import { cache } from 'react';
import type { AcademicOverview, Department, Menu, Page, Profile, Resource, Skill, StudentProfile, Task, User, UserFilter } from '@/lib/types';
import { backendGet } from './backend';

/** GETs that more than one feature needs. With cache() a page and its layout ask only once. */

export const getProfile = cache(() => backendGet<Profile>('/me'));

/** What the student studies, can do and wants to become */
export const getStudentProfile = cache(() => backendGet<StudentProfile>('/me/student-profile'));

/** The menus of this user, in the order of the sidebar. Closed ones are not in it. */
export const getMenus = cache(() => backendGet<Menu[]>('/me/menus'));

/** The first line of a page. Without the menu it shows <NoAccess /> and asks for no data. */
export async function canOpen(slug: string) {
    return (await getMenus()).some((menu) => menu.slug === slug);
}

export const getDepartments = () => backendGet<Department[]>('/departments');

export const getSkills = () => backendGet<Skill[]>('/skills');

/** Featured ones first, then the newest. The jobs page also shows some of them. */
export const getResources = () => backendGet<Resource[]>('/resources');

export const getOverview = () => backendGet<AcademicOverview>('/academic/overview');

/** Open ones first, the closest last day on top. Then the finished ones, the newest first. */
export const getTasks = () => backendGet<Task[]>('/tasks');

/** Only for admins. The user page and the menu permission page need it. */
export function getUsers({ search, role, status, page = 1 }: UserFilter) {
    const query = new URLSearchParams({ search, page: String(page) });
    if (role) query.set('role', role);
    if (status) query.set('status', status);
    return backendGet<Page<User>>(`/users?${query}`);
}
