import { api } from '@/lib/api';
import type { AiJob } from '@/lib/types';
import type { CareerInput } from './types';

export const startAnalysis = (answers: CareerInput) => api.post<AiJob>('/api/career/analyses', answers);
