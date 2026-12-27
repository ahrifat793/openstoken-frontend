import type { Role } from '@/lib/types';

/** The same rules as in FastAPI: everyone needs Settings, and an admin without Menu permission could not undo a mistake */

export const isAlwaysOn = (slug: string) => slug === 'settings' || slug === 'menus';

export const isLocked = (role: Role, slug: string) => slug === 'settings' || (role === 'admin' && slug === 'menus');
