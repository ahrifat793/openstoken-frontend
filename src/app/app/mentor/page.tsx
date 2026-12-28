import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { Mentor } from '@/features/mentor/components/Mentor';
import { getChats, getMessages, getPopularQuestions } from '@/features/mentor/queries';
import { BackendError } from '@/lib/server/backend';
import { rowId, type SearchParams } from '@/lib/server/params';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getProfile } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).mentor.title };
}

export default async function MentorPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await canOpen('mentor'))) return <NoAccess />;
    const { chat } = await searchParams;
    const chatId = rowId(chat);
    if (chat !== undefined && !chatId) notFound();
    const [{ id, full_name, photo_url }, questions, chats, messages] = await Promise.all([
        getProfile(),
        getPopularQuestions(),
        getChats(),
        chatId ? readMessages(chatId) : [],
    ]);
    return (
        <Mentor
            user={{ id, full_name, photo_url }}
            questions={questions}
            hasReadNotice={await hasReadAiNotice(id)}
            chats={chats}
            chatId={chatId}
            messages={messages}
        />
    );
}

async function readMessages(chatId: number) {
    try {
        return await getMessages(chatId);
    } catch (error) {
        if (error instanceof BackendError && error.status === 404) notFound();
        throw error;
    }
}
