'use client';

import { useEffect, useRef, useState } from 'react';

/** How long an exit animation takes. The same as the *-out animations in styles/globals.css. */
export const EXIT_MS = 180;

/**
 * Keeps a closed thing on the page for EXIT_MS, so that its exit animation can be seen.
 * const { mounted, closing } = usePresence(open);
 */
export function usePresence(open: boolean, exitMs = EXIT_MS) {
    const [mounted, setMounted] = useState(open);

    useEffect(() => {
        if (open) {
            setMounted(true);
            return;
        }
        const timer = setTimeout(() => setMounted(false), exitMs);
        return () => clearTimeout(timer);
    }, [open, exitMs]);

    return { mounted: open || mounted, closing: mounted && !open };
}

/** Keeps the last text while closing, or the dialog would go empty */
export function useKeepWhileClosing<T>(open: boolean, value: T): T {
    const last = useRef(value);
    if (open) last.current = value;
    return last.current;
}

/** Becomes true once, when it is scrolled into view */
export function useInViewOnce<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || inView) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) setInView(true);
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [inView]);

    return { ref, inView };
}
