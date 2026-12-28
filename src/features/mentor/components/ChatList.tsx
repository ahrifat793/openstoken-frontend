'use client';

import Link from 'next/link';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Chat } from '../types';

export function ChatList({ chats, openId, onOpen }: { chats: Chat[]; openId?: number; onOpen?: () => void }) {
    const text = useText().mentor;
    const lang = useLang();
    if (!chats.length) return <p className="m-0 px-5 py-5 text-[14px] text-os-muted">{text.noChats}</p>;
    return (
        <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
            {chats.map((chat) => (
                <li key={chat.id}>
                    <Link
                        href={`/app/mentor?chat=${chat.id}`}
                        onClick={onOpen}
                        aria-current={chat.id === openId ? 'page' : undefined}
                        className={cn(
                            'block border-l-2 py-3 pr-5 pl-[18px] transition hover:bg-os-elevated focus-visible:-outline-offset-2',
                            chat.id === openId ? 'border-os-brand' : 'border-transparent',
                        )}
                    >
                        <span className="line-clamp-2 text-[14px] leading-snug [overflow-wrap:anywhere] text-os-text">{chat.title}</span>
                        <span className="mt-1 block text-[12px] text-os-muted">{formatDate(lang, chat.updated_at)}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
