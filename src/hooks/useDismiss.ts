'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

/** With one dialog over another, only the top one listens to the keyboard */
const openModals: symbol[] = [];

/** Dialogs: Escape closes, the page behind does not scroll, Tab stays inside, and focus goes back after closing */
export function useModalA11y(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void, busy = false) {
    const latest = useRef({ onClose, busy });
    latest.current = { onClose, busy };

    useEffect(() => {
        if (!open) return;
        const id = Symbol('modal');
        openModals.push(id);
        const previousFocus = document.activeElement as HTMLElement | null;
        const { overflow, paddingRight } = document.body.style;
        if (openModals.length === 1) {
            const scrollbar = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.overflow = 'hidden';
            if (scrollbar) document.body.style.paddingRight = `${scrollbar}px`;
        }

        const items = () => Array.from(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
        const target = ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current;
        target?.focus({ preventScroll: true });

        function onKeyDown(event: KeyboardEvent) {
            if (openModals.at(-1) !== id) return;
            if (event.key === 'Escape' && !latest.current.busy) latest.current.onClose();
            if (event.key !== 'Tab') return;
            const list = items();
            const first = list[0];
            const last = list.at(-1);
            if (!first || !last) return event.preventDefault();
            const current = document.activeElement;
            const inside = ref.current?.contains(current) && current !== ref.current;
            if (event.shiftKey && (current === first || !inside)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (current === last || !ref.current?.contains(current))) {
                event.preventDefault();
                first.focus();
            }
        }
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            openModals.splice(openModals.indexOf(id), 1);
            if (openModals.length === 0) Object.assign(document.body.style, { overflow, paddingRight });
            previousFocus?.focus({ preventScroll: true });
        };
    }, [open, ref]);
}

/** Menus: a click outside or Escape closes */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
    const latest = useRef(onClose);
    latest.current = onClose;

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: MouseEvent) => {
            if (!ref.current?.contains(event.target as Node)) latest.current();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') latest.current();
        };
        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open, ref]);
}
