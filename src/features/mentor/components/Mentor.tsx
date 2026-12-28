'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AppPage } from '@/components/layout/AppShell';
import { Button, buttonClass, Card, CardHeader, Dialog } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useText } from '@/i18n/LanguageProvider';
import type { Chat, ChatMessage } from '../types';
import { ChatList } from './ChatList';
import { ChatWindow, type ChatWindowProps } from './ChatWindow';

/** The open chat is in the address as ?chat=12 */
export function Mentor({ chats, chatId, messages, ...props }: ChatWindowProps & { chats: Chat[]; chatId?: number; messages: ChatMessage[] }) {
    const text = useText().mentor;
    const { params, setAddress } = useAddress();
    const [listOpen, setListOpen] = useState(false);
    const openId = Number(params.get('chat')) || undefined;

    // Another chat gets a new window. A new chat that has just got its number stays in the same one,
    // or the answer that is being written would stop.
    const [created, setCreated] = useState<number>();
    const [view, setView] = useState({ window: 0, id: openId });
    const isSame = view.id === undefined && openId === created;
    // After the back button the address is new a moment before the messages are
    if (view.id !== openId && (isSame || chatId === openId)) {
        setView({ window: isSame ? view.window : view.window + 1, id: openId });
        setCreated(undefined);
    }

    return (
        <AppPage
            title={text.title}
            subtitle={text.subtitle}
            actions={
                <>
                    <Button variant="secondary" size="sm" className="xl:hidden" onClick={() => setListOpen(true)}>
                        {text.openChats}
                    </Button>
                    <Link href="/app/mentor/plans" className={buttonClass('secondary', 'sm')}>
                        {text.plans.title}
                    </Link>
                    <Link href="/app/mentor" className={buttonClass('secondary', 'sm')}>
                        {text.newChat}
                    </Link>
                </>
            }
        >
            <div className="flex items-start gap-6">
                <Card className="sticky top-22 max-h-[calc(100svh-7rem)] w-64 shrink-0 overflow-y-auto max-xl:hidden">
                    <CardHeader title={text.chats} />
                    <ChatList chats={chats} openId={openId} />
                </Card>
                <ChatWindow
                    key={view.window}
                    id={view.id}
                    saved={messages}
                    onCreated={(id) => {
                        if (id === openId) return;
                        setCreated(id);
                        setAddress({ chat: String(id) });
                    }}
                    {...props}
                />
            </div>
            <Dialog open={listOpen} onClose={() => setListOpen(false)} title={text.chats} size="sm">
                <div className="-mx-5 -mb-5 border-t border-os-border sm:-mx-6 sm:-mb-6">
                    <ChatList chats={chats} openId={openId} onOpen={() => setListOpen(false)} />
                </div>
            </Dialog>
        </AppPage>
    );
}
