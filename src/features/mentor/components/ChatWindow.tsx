'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { BrandMark } from '@/components/layout/Brand';
import { AiNotice } from '@/components/common/AiNotice';
import { Alert, Avatar, Button, Card, inlineLinkClass, textareaClass, Thinking } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { Profile } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { ChatMessage, PopularQuestion } from '../types';
import { useChat } from '../useChat';
import { PopularQuestions } from './PopularQuestions';

/** The same limit as in FastAPI */
const MAX_LENGTH = 2000;

export type ChatWindowProps = {
    user: Pick<Profile, 'id' | 'full_name' | 'photo_url'>;
    questions: PopularQuestion[];
    hasReadNotice: boolean;
};

export function ChatWindow({
    id,
    saved,
    onCreated,
    user,
    questions,
    hasReadNotice,
}: ChatWindowProps & { id?: number; saved: ChatMessage[]; onCreated: (id: number) => void }) {
    const text = useText().mentor;
    const serverText = useServerText();
    const { messages, answer, busy, error, ask } = useChat({ id, saved, onCreated });
    const [draft, setDraft] = useState('');
    const followsEnd = useRef(true);
    /** Where the page was put last. Higher up means that the student has scrolled. */
    const lastTop = useRef(0);

    // The page follows the answer, but not when the student has scrolled up to read
    useEffect(() => {
        const onScroll = () => {
            followsEnd.current = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 80;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    useEffect(() => {
        const { scrollHeight } = document.documentElement;
        // With a fast answer the next piece can come before the scroll event
        if (window.scrollY < lastTop.current - 4 && window.innerHeight + window.scrollY < scrollHeight - 80) followsEnd.current = false;
        if (messages.length && followsEnd.current) window.scrollTo({ top: scrollHeight, behavior: 'instant' });
        lastTop.current = window.scrollY;
    }, [messages, answer, busy, error]);

    function start(question: string, isAgain = false) {
        followsEnd.current = true;
        lastTop.current = 0;
        void ask(question, isAgain);
    }

    function submit(event?: FormEvent) {
        event?.preventDefault();
        if (busy || !draft.trim()) return;
        start(draft.trim());
        setDraft('');
    }

    /** Enter sends, Shift + Enter makes a new line. While a Bangla word is being formed Enter belongs to the keyboard. */
    function onKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        submit();
    }

    // A question that was asked again after a problem is shown only once
    const shown = messages.filter(({ sender, content }, index) => {
        const next = messages[index + 1];
        return !(sender === 'user' && next?.sender === 'user' && next.content === content);
    });
    const last = shown.at(-1);
    const canAskAgain = !busy && last?.sender === 'user' && (error?.canRetry ?? true);

    return (
        <Card className="mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-4xl min-w-0 flex-col sm:min-h-[calc(100svh-7.5rem)]">
            <AiNotice userId={user.id} hasRead={hasReadNotice} className="m-4 mb-0 sm:m-6 sm:mb-0" />
            <div aria-live="polite" aria-busy={busy} className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                {shown.length === 0 ? <PopularQuestions questions={questions} onAsk={start} /> : null}
                {shown.map((message) => (
                    <Bubble key={message.id} sender={message.sender} user={user}>
                        {message.content}
                    </Bubble>
                ))}
                {answer ? (
                    <Bubble sender="ai" user={user}>
                        {answer}
                    </Bubble>
                ) : null}
                {busy && !answer ? (
                    <div className="flex animate-rise-in items-center gap-3">
                        <BrandMark className="size-9 shrink-0" />
                        <Thinking />
                    </div>
                ) : null}
                {error || canAskAgain ? (
                    <Alert tone={error ? 'error' : 'info'}>
                        <p className="m-0">{error ? serverText(error.message) : text.noAnswer}</p>
                        {canAskAgain ? (
                            <button type="button" onClick={() => start(last.content, true)} className={inlineLinkClass}>
                                {text.askAgain}
                            </button>
                        ) : null}
                    </Alert>
                ) : null}
            </div>

            <form onSubmit={submit} className="sticky bottom-0 border-t border-os-border bg-os-card p-4 sm:px-6">
                <div className="flex items-end gap-2.5">
                    <textarea
                        aria-label={text.question}
                        placeholder={text.placeholder}
                        rows={1}
                        maxLength={MAX_LENGTH}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={onKeyDown}
                        className={cn(textareaClass, 'field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none py-2')}
                    />
                    <Button type="submit" loading={busy} loadingLabel={text.wait} disabled={!draft.trim()}>
                        {text.send}
                    </Button>
                </div>
                <p className="m-0 mt-2 text-[13px] text-os-muted">{text.encourage}</p>
            </form>
        </Card>
    );
}

/** The text of the AI is shown as plain text, so HTML in it never runs */
function Bubble({ sender, user, children }: { sender: ChatMessage['sender']; user: ChatWindowProps['user']; children: ReactNode }) {
    const text = useText().mentor;
    const isMine = sender === 'user';
    return (
        <div className={cn('flex animate-rise-in gap-3', isMine && 'flex-row-reverse')}>
            {isMine ? <Avatar name={user.full_name} src={user.photo_url ?? undefined} /> : <BrandMark className="size-9 shrink-0" />}
            <div
                className={cn(
                    'max-w-[34rem] min-w-0 border px-4 py-3 text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap',
                    isMine ? 'border-os-brand-border bg-os-brand-soft-bg' : 'border-os-border bg-os-elevated',
                )}
            >
                <span className="sr-only">{isMine ? text.you : text.ai}: </span>
                {children}
            </div>
        </div>
    );
}
