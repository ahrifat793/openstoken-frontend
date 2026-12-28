'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toApiError, type ApiError } from '@/lib/api';
import { createChat, sendMessage } from './mutations';
import type { ChatMessage } from './types';

/** One open chat. Leaving it stops the answer that is still being written. */
export function useChat({ id, saved, onCreated }: { id?: number; saved: ChatMessage[]; onCreated: (id: number) => void }) {
    const router = useRouter();
    const [messages, setMessages] = useState(saved);
    /** What the AI has written so far */
    const [answer, setAnswer] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<ApiError>();
    const chatId = useRef(id);
    const leave = useRef<AbortController>(undefined);

    useEffect(() => {
        const controller = new AbortController();
        leave.current = controller;
        return () => controller.abort();
    }, []);

    async function ask(question: string, isAgain = false) {
        const { signal } = leave.current!;
        const mine: ChatMessage = { id: -Date.now(), sender: 'user', content: question, created_at: new Date().toISOString() };
        setMessages((list) => [...(isAgain ? list.slice(0, -1) : list), mine]);
        setAnswer('');
        setError(undefined);
        setBusy(true);
        let isSaved = false;
        try {
            chatId.current ??= (await createChat()).id;
            if (signal.aborted) return;
            const reply = await sendMessage(chatId.current, question, {
                signal,
                onSaved: () => {
                    isSaved = true;
                    onCreated(chatId.current!);
                    // Now it is in the list, also when the student leaves before the answer is finished
                    router.refresh();
                },
                onText: (text) => setAnswer((current) => current + text),
            });
            setMessages((list) => [...list, reply]);
            setAnswer('');
        } catch (failure) {
            if (signal.aborted) return;
            setError(toApiError(failure));
        }
        setBusy(false);
        // Or the back button would show this chat without the answer
        if (isSaved && !signal.aborted) router.refresh();
    }

    return { messages, answer, busy, error, ask };
}
