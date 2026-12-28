import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Chat, ChatMessage, PopularQuestion } from './types';

export const getPopularQuestions = () => backendGet<PopularQuestion[]>('/popular-questions');

/** The last used chat first */
export const getChats = () => backendGet<Chat[]>('/ai/chats');

/** The oldest message first */
export const getMessages = (chatId: number) => backendGet<ChatMessage[]>(`/ai/chats/${chatId}/messages`);
