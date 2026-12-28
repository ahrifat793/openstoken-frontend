import { api, ApiError } from '@/lib/api';
import type { AiJob } from '@/lib/types';
import type { Chat, ChatMessage } from './types';

/** Gives the empty chat again when there already is one */
export const createChat = () => api.post<Chat>('/api/mentor/chats');

export const startStudyPlan = (goal: string, days: number) => api.post<AiJob>('/api/mentor/study-plans', { goal, days });

type Listener = {
    /** The question is in the database */
    onSaved: () => void;
    /** The next piece of the answer */
    onText: (text: string) => void;
    signal: AbortSignal;
};

/** Ask a question. Gives the whole answer when it is finished and saved. */
export async function sendMessage(chatId: number, content: string, { onSaved, onText, signal }: Listener) {
    let answer: ChatMessage | undefined;
    await api.stream(
        `/api/mentor/chats/${chatId}/messages`,
        { content },
        (name, data) => {
            if (name === 'question') onSaved();
            if (name === 'delta') onText((data as { text: string }).text);
            if (name === 'answer') answer = data as ChatMessage;
            if (name === 'error') throw new ApiError(503, (data as { message: string }).message);
        },
        signal,
    );
    if (!answer) throw new ApiError(0, 'The connection was lost before the answer was finished.');
    return answer;
}
