import 'server-only';
import { backendFind, backendGet } from '@/lib/server/backend';
import type { Plan } from '@/lib/types';
import type { Chat, ChatMessage, PopularQuestion } from './types';

export const getPopularQuestions = () => backendGet<PopularQuestion[]>('/popular-questions');

/** The last used chat first */
export const getChats = () => backendGet<Chat[]>('/ai/chats');

/** The oldest message first */
export const getMessages = (chatId: number) => backendFind<ChatMessage[]>(`/ai/chats/${chatId}/messages`);

/** The newest first */
export const getStudyPlans = () => backendGet<Plan[]>('/ai/study-plans');
