import { api } from '@/lib/api';
import type { Role } from '@/lib/types';
import type { MenuInfo, UserMenu } from './types';

export const updateMenu = (id: number, changes: { name?: string; is_active?: boolean }) => api.patch<MenuInfo>(`/api/menus/${id}`, changes);

export const saveOrder = (menus: MenuInfo[]) => api.put<MenuInfo[]>('/api/menus/order', { menu_ids: menus.map((menu) => menu.id) });

export const saveRoleMenus = (role: Role, menu_ids: number[]) => api.put<MenuInfo[]>(`/api/menus/roles/${role}`, { menu_ids });

/** Only what is different from the role is sent. Nothing different means: the menus of the role. */
export const saveUserMenus = (userId: number, menus: UserMenu[]) =>
    api.put<UserMenu[]>(`/api/menus/users/${userId}`, {
        menus: menus.filter((menu) => menu.is_allowed !== menu.is_default).map((menu) => ({ menu_id: menu.id, is_allowed: menu.is_allowed })),
    });
