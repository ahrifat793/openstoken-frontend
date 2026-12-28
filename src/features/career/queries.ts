import 'server-only';
import { backendFind, backendGet } from '@/lib/server/backend';
import type { CareerAnalysis, CareerSummary } from './types';

/** The newest first */
export const getAnalyses = () => backendGet<CareerSummary[]>('/ai/career-analyses');

export const getAnalysis = (id: number) => backendFind<CareerAnalysis>(`/ai/career-analyses/${id}`);
