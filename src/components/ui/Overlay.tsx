'use client';

import { X } from 'lucide-react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDismiss, useModalA11y } from '@/hooks/useDismiss';
import { useKeepWhileClosing, usePresence } from '@/hooks/useMotion';
import { useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Alert } from './Feedback';
import { iconButtonClass } from './styles';

const dialogSizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

type DialogProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: ReactNode;
    size?: keyof typeof dialogSizes;
    /** While work is going on, Escape or a click outside does not close it */
    busy?: boolean;
    children?: ReactNode;
    /** The buttons at the bottom */
    footer?: ReactNode;
    /** Called when the form is submitted */
    onSubmit?: () => void;
};

/** The base of all dialogs. On closing, the exit animation runs first. */
export function Dialog({ open, onClose, size = 'md', busy = false, onSubmit, ...content }: DialogProps) {
    const text = useText().ui;
    const { mounted, closing } = usePresence(open);
    const { title, description, children, footer } = useKeepWhileClosing(open, content);
    const panel = useRef<HTMLFormElement>(null);
    useModalA11y(panel, open, onClose, busy);
    if (!mounted) return null;

    function submit(event: FormEvent) {
        event.preventDefault();
        if (open && !busy) onSubmit?.();
    }

    return createPortal(
        <div
            role="presentation"
            onMouseDown={(event) => event.target === event.currentTarget && open && !busy && onClose()}
            className={cn(
                'fixed inset-0 z-50 flex items-end justify-center bg-os-overlay sm:items-center sm:px-4',
                closing ? 'pointer-events-none animate-fade-out' : 'animate-fade-in',
            )}
        >
            <form
                ref={panel}
                noValidate
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                onSubmit={submit}
                className={cn(
                    'max-h-[92dvh] w-full overflow-y-auto border border-os-border bg-os-card p-5 outline-none sm:p-6',
                    dialogSizes[size],
                    closing ? 'animate-rise-out' : 'animate-rise-in',
                )}
            >
                <div className="flex items-start justify-between gap-4">
                    <h2 className="m-0 font-display text-[20px] font-semibold tracking-[-0.03em] [overflow-wrap:anywhere] text-os-text">{title}</h2>
                    <button
                        type="button"
                        aria-label={text.close}
                        disabled={busy}
                        onClick={onClose}
                        className={cn(iconButtonClass, '-mt-1.5 -mr-1.5 border-transparent')}
                    >
                        <X className="size-4" />
                    </button>
                </div>
                {description ? <div className="m-0 mt-1 text-[14px] leading-relaxed text-os-muted">{description}</div> : null}
                {children ? <div className="mt-5 grid gap-4">{children}</div> : null}
                {footer ? <div className="mt-5 flex flex-wrap justify-end gap-2.5">{footer}</div> : null}
            </form>
        </div>,
        document.body,
    );
}

/** A dialog that takes input, with an error, Cancel and Save */
export function FormDialog({
    submitLabel,
    busyLabel,
    error,
    children,
    ...dialog
}: Omit<DialogProps, 'footer' | 'onSubmit'> & { onSubmit: () => void; submitLabel: string; busyLabel?: string; error?: string | null }) {
    const text = useText().ui;
    return (
        <Dialog
            {...dialog}
            footer={
                <>
                    <Button variant="secondary" disabled={dialog.busy} onClick={dialog.onClose}>
                        {text.cancel}
                    </Button>
                    <Button type="submit" loading={dialog.busy} loadingLabel={busyLabel ?? text.saving}>
                        {submitLabel}
                    </Button>
                </>
            }
        >
            {children}
            {error ? <Alert tone="error">{error}</Alert> : null}
        </Dialog>
    );
}

/** Asks before something like deleting */
export function ConfirmDialog({
    confirmLabel,
    cancelLabel,
    busyLabel,
    danger = false,
    onConfirm,
    ...dialog
}: Pick<DialogProps, 'open' | 'onClose' | 'title' | 'description' | 'busy'> & {
    confirmLabel?: string;
    cancelLabel?: string;
    busyLabel?: string;
    danger?: boolean;
    onConfirm: () => void;
}) {
    const text = useText().ui;
    return (
        <Dialog
            {...dialog}
            size="sm"
            onSubmit={onConfirm}
            footer={
                <>
                    <Button variant="secondary" size="sm" disabled={dialog.busy} onClick={dialog.onClose} data-autofocus>
                        {cancelLabel ?? text.cancel}
                    </Button>
                    <Button type="submit" variant={danger ? 'danger' : 'primary'} size="sm" loading={dialog.busy} loadingLabel={busyLabel ?? text.working}>
                        {confirmLabel ?? text.confirm}
                    </Button>
                </>
            }
        />
    );
}

/* ---------- Dropdown menu ---------- */
export type MenuItem = { label: string; onSelect: () => void; danger?: boolean; disabled?: boolean };

export function Menu({
    label,
    trigger,
    items,
    header,
    triggerClassName = iconButtonClass,
    onOpenChange,
}: {
    label: string;
    trigger: ReactNode;
    items: MenuItem[];
    header?: ReactNode;
    triggerClassName?: string;
    onOpenChange?: (open: boolean) => void;
}) {
    const [open, setOpenState] = useState(false);
    const { mounted, closing } = usePresence(open);
    const root = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);

    function setOpen(next: boolean) {
        setOpenState(next);
        onOpenChange?.(next);
    }
    useDismiss(root, open, () => {
        setOpen(false);
        if (root.current?.contains(document.activeElement)) button.current?.focus();
    });

    /** The up and down arrows go from one item to another */
    function move(step: 1 | -1) {
        const list = Array.from(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? []);
        const index = list.indexOf(document.activeElement as HTMLElement);
        const next = index < 0 ? (step === 1 ? 0 : list.length - 1) : (index + step + list.length) % list.length;
        list[next]?.focus();
    }

    return (
        <div
            ref={root}
            className="relative"
            onKeyDown={(event) => {
                if (!open || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
                event.preventDefault();
                move(event.key === 'ArrowDown' ? 1 : -1);
            }}
        >
            <button
                ref={button}
                type="button"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={triggerClassName}
            >
                {trigger}
            </button>
            {mounted ? (
                <div
                    role="menu"
                    aria-label={label}
                    className={cn(
                        'absolute top-full right-0 z-[60] mt-1 w-max max-w-64 min-w-[168px] border border-os-border bg-os-card py-1 shadow-(--os-menu-shadow)',
                        closing ? 'pointer-events-none animate-menu-out' : 'animate-menu-in',
                    )}
                >
                    {header ? <div className="mb-1 border-b border-os-border px-3.5 py-3">{header}</div> : null}
                    {items.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            role="menuitem"
                            disabled={item.disabled}
                            onClick={() => {
                                setOpen(false);
                                button.current?.focus();
                                item.onSelect();
                            }}
                            className={cn(
                                'block w-full px-3.5 py-3 text-left transition disabled:opacity-60',
                                item.danger ? 'text-os-danger-soft hover:bg-os-danger-bg' : 'text-os-text hover:bg-os-elevated',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
