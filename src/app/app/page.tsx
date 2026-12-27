import { redirect } from 'next/navigation';
import { getMenus } from '@/lib/server/queries';

/** Opens the first page of this user. Settings can't be closed, so there is always one. */
export default async function AppIndexPage() {
    const menus = await getMenus();
    redirect(menus[0]?.path ?? '/app/settings');
}
