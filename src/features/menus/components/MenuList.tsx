'use client';

import { ArrowDown, ArrowUp, Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useOptimistic, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardHeader, FormDialog, iconButtonClass, Switch, TextField } from '@/components/ui';
import { useSave } from '@/hooks/useSave';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { groupOf, MENU_GROUPS } from '@/lib/menus';
import { cn } from '@/lib/utils';
import { isAlwaysOn } from '../locked';
import { saveOrder, updateMenu } from '../mutations';
import type { MenuInfo } from '../types';

/** The names, the order, and which menus are on for everyone */
export function MenuList({ menus }: { menus: MenuInfo[] }) {
    const router = useRouter();
    const text = useText().menus;
    const serverText = useServerText();
    const { save } = useSave();
    const [shown, setShown] = useOptimistic(menus);
    const [editing, setEditing] = useState<MenuInfo | null>(null);
    const [name, setName] = useState('');
    const [error, setError] = useState<string>();
    const [busy, setBusy] = useState(false);

    /** Changes places with the next menu of the same part of the sidebar */
    function swap(menu: MenuInfo, other: MenuInfo) {
        const next = shown.map((item) => (item === menu ? other : item === other ? menu : item));
        save(() => saveOrder(next), { show: () => setShown(next) });
    }

    function toggle(menu: MenuInfo, is_active: boolean) {
        save(() => updateMenu(menu.id, { is_active }), {
            show: () => setShown(shown.map((item) => (item === menu ? { ...item, is_active } : item))),
        });
    }

    async function rename() {
        if (!editing) return;
        if (!name.trim()) return setError(text.list.nameRequired);
        setBusy(true);
        try {
            await updateMenu(editing.id, { name });
            setEditing(null);
            toast.success(text.list.renamed);
            router.refresh();
        } catch (failure) {
            const problem = toApiError(failure);
            setError(serverText(problem.of('name') ?? problem.message));
        }
        setBusy(false);
    }

    return (
        <div className="grid gap-4 sm:gap-6">
            {MENU_GROUPS.map((group) => {
                const items = shown.filter((menu) => groupOf(menu.slug) === group);
                return (
                    <Card key={group}>
                        <CardHeader title={text.groups[group]} />
                        <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                            {items.map((menu, index) => {
                                const label = serverText(menu.name);
                                const [before, after] = [items[index - 1], items[index + 1]];
                                return (
                                    <li key={menu.id} className="flex items-center gap-3 px-4 sm:gap-4 sm:px-5">
                                        <div className="flex shrink-0 gap-1">
                                            <button
                                                type="button"
                                                disabled={!before}
                                                aria-label={text.list.moveUp(label)}
                                                onClick={() => before && swap(menu, before)}
                                                className={cn(iconButtonClass, 'disabled:opacity-30')}
                                            >
                                                <ArrowUp aria-hidden className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={!after}
                                                aria-label={text.list.moveDown(label)}
                                                onClick={() => after && swap(menu, after)}
                                                className={cn(iconButtonClass, 'disabled:opacity-30')}
                                            >
                                                <ArrowDown aria-hidden className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={text.list.rename(label)}
                                                title={text.list.renameTitle}
                                                onClick={() => {
                                                    setEditing(menu);
                                                    setName(menu.name);
                                                    setError(undefined);
                                                }}
                                                className={cn(iconButtonClass, 'border-transparent')}
                                            >
                                                <Pencil aria-hidden className="size-4" />
                                            </button>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <Switch
                                                label={label}
                                                hint={isAlwaysOn(menu.slug) ? text.list.alwaysOn : menu.is_active ? undefined : text.list.hidden}
                                                checked={menu.is_active}
                                                disabled={isAlwaysOn(menu.slug)}
                                                onChange={(isOn) => toggle(menu, isOn)}
                                            />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                );
            })}
            <FormDialog
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={text.list.renameTitle}
                description={text.list.renameHint}
                busy={busy}
                submitLabel={text.list.saveName}
                onSubmit={() => void rename()}
            >
                <TextField
                    id="menu-name"
                    label={text.list.name}
                    data-autofocus
                    maxLength={100}
                    value={name}
                    error={error}
                    onChange={(event) => setName(event.target.value)}
                />
            </FormDialog>
        </div>
    );
}
