'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toApiError } from '@/lib/api';
import { updateResume } from './mutations';
import type { Resume, ResumeContent } from './types';

export type ResumeFields = ResumeContent & { title: string };

/** Saving starts when nothing was typed for this long */
const WAIT_MS = 800;
const RETRY_MS = 5000;

/**
 * Saves a resume while the student types. Only what has changed is sent, one request at a time.
 * What is not saved yet is also kept in this browser tab, so a lost connection or a reload loses nothing.
 */
export function useResumeDraft(resume: Resume, { onCompleted }: { onCompleted: () => void }) {
    const router = useRouter();
    const [fields, setFields] = useState<ResumeFields>({ ...resume.content!, title: resume.title });
    const [status, setStatus] = useState<'saved' | 'saving' | 'failed'>('saved');
    /** What FastAPI said when saving failed */
    const [problem, setProblem] = useState<string>();

    const unsaved = useRef<Partial<ResumeFields>>({});
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const running = useRef<Promise<boolean> | null>(null);
    const isOpen = useRef(true);
    const hasChanged = useRef(false);
    const isCompleted = useRef(resume.is_completed);
    const storageKey = `openstoken-resume-${resume.id}`;

    function keep() {
        try {
            if (Object.keys(unsaved.current).length) sessionStorage.setItem(storageKey, JSON.stringify(unsaved.current));
            else sessionStorage.removeItem(storageKey);
        } catch {
            // The storage is full or closed. Saving itself still works.
        }
    }

    function change(name: keyof ResumeFields, value: string) {
        setFields((current) => ({ ...current, [name]: value }));
        hasChanged.current = true;
        // A resume can't be without a name, so the last good one stays
        if (name === 'title' && !value.trim()) delete unsaved.current.title;
        else unsaved.current[name] = value;
        keep();
        if (Object.keys(unsaved.current).length) {
            setStatus((current) => (current === 'failed' ? current : 'saving'));
            clearTimeout(timer.current);
            timer.current = setTimeout(flush, WAIT_MS);
        }
    }

    /** Save everything now. False when it did not work. */
    function flush() {
        clearTimeout(timer.current);
        running.current ??= send().finally(() => {
            running.current = null;
        });
        return running.current;
    }

    async function send() {
        while (Object.keys(unsaved.current).length) {
            const batch = { ...unsaved.current };
            const { title, ...content } = batch;
            setStatus('saving');
            try {
                const saved = await updateResume(resume.id, { title, content: Object.keys(content).length ? content : undefined });
                // What was typed again in the meantime goes with the next round
                for (const name of Object.keys(batch) as (keyof ResumeFields)[]) {
                    if (unsaved.current[name] === batch[name]) delete unsaved.current[name];
                }
                keep();
                if (saved.is_completed && !isCompleted.current) onCompleted();
                isCompleted.current = saved.is_completed;
            } catch (failure) {
                const error = toApiError(failure);
                setProblem(error.message);
                setStatus('failed');
                // The same text would be refused again, but a lost connection comes back
                if (isOpen.current && (error.status === 0 || error.status >= 500)) timer.current = setTimeout(flush, RETRY_MS);
                return false;
            }
        }
        setStatus('saved');
        return true;
    }

    // Always the functions of the last render, for the effect that runs only once
    const latest = useRef({ flush });
    latest.current = { flush };

    useEffect(() => {
        isOpen.current = true;
        let kept: Partial<ResumeFields> = {};
        try {
            kept = JSON.parse(sessionStorage.getItem(storageKey) ?? '{}') as Partial<ResumeFields>;
        } catch {
            // Nothing that can be used
        }
        if (Object.keys(kept).length) {
            unsaved.current = { ...kept, ...unsaved.current };
            hasChanged.current = true;
            setFields((current) => ({ ...current, ...unsaved.current }));
            void latest.current.flush();
        }

        const warn = (event: BeforeUnloadEvent) => {
            if (Object.keys(unsaved.current).length) event.preventDefault();
        };
        const retry = () => void latest.current.flush();
        window.addEventListener('beforeunload', warn);
        window.addEventListener('online', retry);
        return () => {
            window.removeEventListener('beforeunload', warn);
            window.removeEventListener('online', retry);
            isOpen.current = false;
            // The next page may have been made before the last words were saved
            if (hasChanged.current) void latest.current.flush().then(() => router.refresh());
        };
    }, [router, storageKey]);

    return { fields, change, status, problem, flush };
}
