import type { Menu, User } from '@/lib/types';

export type MenuInfo = Menu & { is_active: boolean };

/** When both are not the same, an admin has set this menu for the user alone */
export type UserMenu = MenuInfo & { is_default: boolean; is_allowed: boolean };

export type ChosenUser = { user: User; menus: UserMenu[] };
