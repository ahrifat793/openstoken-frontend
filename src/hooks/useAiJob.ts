'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import type { AiJob } from '@/lib/types';

const EVERY_MS = 2000;

/**
 * Work of the AI that takes longer than a request: start it, look until it is finished, then load the new result.
 * The id is kept in this tab, so after a reload or another page it goes on from there.
 * The name says which work it is, for example 'study_plan'.
 */
export function useAiJob(name: string, onDone: (resultId: number) => void) {
    const router = useRouter();
    const key = `ai-job-${name}`;
    const [starting, setStarting] = useState(false);
    const [jobId, setJobId] = useState<string | null>(null);
    const [error, setError] = useState<ApiError>();
    const [loading, load] = useTransition();
    const latest = useRef(onDone);
    latest.current = onDone;

    useEffect(() => setJobId(sessionStorage.getItem(key)), [key]);

    useEffect(() => {
        if (!jobId) return;
        let left = false;
        let timer: ReturnType<typeof setTimeout>;

        function end(problem?: ApiError) {
            sessionStorage.removeItem(key);
            setError(problem);
            setJobId(null);
        }

        async function look() {
            let job: AiJob | undefined;
            try {
                job = await api.get<AiJob>(`/api/ai-jobs/${jobId}`);
            } catch (failure) {
                if (left) return;
                const problem = toApiError(failure);
                // FastAPI keeps the work in its memory, so a restart loses it
                if (problem.status === 404) return end(new ApiError(503, 'We lost track of this work. If the result is not here, start it again.'));
                if (problem.status >= 400 && problem.status < 500) return end(problem);
                // Without internet the work still goes on, so look again later
            }
            if (left) return;
            if (job?.status === 'failed') return end(new ApiError(503, job.error ?? 'Something went wrong. Please try again.'));
            if (job?.status !== 'completed') {
                timer = setTimeout(look, EVERY_MS);
                return;
            }
            end();
            // "busy" stays on until the new result is on the page
            load(() => {
                router.refresh();
                latest.current(job.result_id!);
            });
        }
        void look();

        return () => {
            left = true;
            clearTimeout(timer);
        };
    }, [jobId, key, router]);

    async function start(work: () => Promise<AiJob>) {
        setStarting(true);
        setError(undefined);
        try {
            const { id } = await work();
            sessionStorage.setItem(key, id);
            setJobId(id);
        } catch (failure) {
            setError(toApiError(failure));
        }
        setStarting(false);
    }

    return { busy: starting || jobId !== null || loading, error, start };
}
