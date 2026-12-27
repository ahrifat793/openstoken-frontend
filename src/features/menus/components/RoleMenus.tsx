'use client';

import { useOptimistic } from 'react';
import { Alert, Card, CardHeader, CheckboxField } from '@/components/ui';
import { useSave } from '@/hooks/useSave';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { groupOf } from '@/lib/menus';
import type { Role } from '@/lib/types';
import { isLocked } from '../locked';
import { saveRoleMenus } from '../mutations';
import type { MenuInfo } from '../types';

const ROLES: Role[] = ['student', 'admin'];

/** The menus that everyone with a role gets */
export function RoleMenus({ menus, roleMenus }: { menus: MenuInfo[]; roleMenus: Record<Role, number[]> }) {
    const { menus: text, users } = useText();
    const serverText = useServerText();
    const { save } = useSave();
    const [shown, setShown] = useOptimistic(roleMenus);

    function toggle(role: Role, id: number, isOn: boolean) {
        const ids = isOn ? [...shown[role], id] : shown[role].filter((other) => other !== id);
        save(() => saveRoleMenus(role, ids), { show: () => setShown({ ...shown, [role]: ids }) });
    }

    return (
        <div className="grid gap-4 sm:gap-6">
            <Alert>{text.roles.note}</Alert>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 md:items-start">
                {ROLES.map((role) => {
                    const possible = menus.filter((menu) => role === 'admin' || groupOf(menu.slug) !== 'admin');
                    return (
                        <Card key={role}>
                            <CardHeader title={users.roles[role]} sub={text.roles.count(shown[role].length, possible.length)} />
                            <div className="divide-y divide-os-border-soft px-4 sm:px-5">
                                {possible.map((menu) => (
                                    <CheckboxField
                                        key={menu.id}
                                        label={serverText(menu.name)}
                                        hint={menu.is_active ? undefined : text.roles.off}
                                        checked={shown[role].includes(menu.id)}
                                        disabled={isLocked(role, menu.slug)}
                                        onChange={(isOn) => toggle(role, menu.id, isOn)}
                                    />
                                ))}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
