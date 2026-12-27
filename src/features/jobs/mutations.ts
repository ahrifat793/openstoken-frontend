import { api } from '@/lib/api';
import type { Job, JobInput } from './types';

export const createJob = (job: JobInput) => api.post<Job>('/api/jobs', job);

export const updateJob = (id: number, job: JobInput) => api.patch<Job>(`/api/jobs/${id}`, job);

export const deleteJob = (id: number) => api.delete<{ message: string }>(`/api/jobs/${id}`);
