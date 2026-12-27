/** The three parts of the sidebar. Admin menus can't be given to students, FastAPI refuses that too. */
const ADMIN_MENUS = ['users', 'menus', 'manage-jobs', 'manage-resources'];

export type MenuGroup = 'student' | 'admin' | 'account';
export const MENU_GROUPS: MenuGroup[] = ['student', 'admin', 'account'];

export function groupOf(slug: string): MenuGroup {
    if (slug === 'settings') return 'account';
    return ADMIN_MENUS.includes(slug) ? 'admin' : 'student';
}
