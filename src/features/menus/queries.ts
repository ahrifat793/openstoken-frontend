import 'server-only';
import { backendGet, BackendError } from '@/lib/server/backend';
import type { Role, User } from '@/lib/types';
import type { ChosenUser, MenuInfo, UserMenu } from './types';

export const getAllMenus = () => backendGet<MenuInfo[]>('/menus');

export const getRoleMenus = (role: Role) => backendGet<MenuInfo[]>(`/role-menus/${role}`);

/** Null when nobody is chosen, or when the user was deleted */
export async function getChosenUser(id: number | undefined): Promise<ChosenUser | null> {
    if (!id) return null;
    try {
        const [user, menus] = await Promise.all([backendGet<User>(`/users/${id}`), backendGet<UserMenu[]>(`/users/${id}/menus`)]);
        return { user, menus };
    } catch (error) {
        if (error instanceof BackendError && error.status === 404) return null;
        throw error;
    }
}
