export type PopularQuestion = { id: number; question: string };

/** The title is the first question. A chat without one is not in the list. */
export type Chat = { id: number; title: string | null; created_at: string; updated_at: string };

export type ChatMessage = { id: number; sender: 'user' | 'ai'; content: string; created_at: string };
