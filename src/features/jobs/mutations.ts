import { api } from '@/lib/api';
import type { AiJob } from '@/lib/types';
import type { Job, JobInput, Resume, ResumeChanges } from './types';

export const createJob = (job: JobInput) => api.post<Job>('/api/jobs', job);

export const updateJob = (id: number, job: JobInput) => api.patch<Job>(`/api/jobs/${id}`, job);

export const deleteJob = (id: number) => api.delete<{ message: string }>(`/api/jobs/${id}`);

/** It starts with the name, email, phone and skills of the student */
export const createResume = (title: string) => api.post<Resume>('/api/jobs/resumes', { title });

export const updateResume = (id: number, changes: ResumeChanges) => api.patch<Resume>(`/api/jobs/resumes/${id}`, changes);

export function uploadResume(file: File) {
    const form = new FormData();
    form.append('resume', file);
    return api.post<Resume>('/api/jobs/resumes/upload', form);
}

export const downloadResume = (id: number, title: string) => api.download(`/api/jobs/resumes/${id}/download`, `${title}.pdf`);

/** Without a change since the last score it is finished at once, with the same score */
export const startScore = (resumeId: number) => api.post<AiJob>(`/api/jobs/resumes/${resumeId}/score`);

export const startInterview = (role: string) => api.post<AiJob>('/api/jobs/interviews', { target_role: role });

/** With the number of the question, so an answer never lands on another one */
export const sendAnswer = (interviewId: number, questionNo: number, answer: string) =>
    api.post<AiJob>(`/api/jobs/interviews/${interviewId}/answers`, { question_no: questionNo, answer });
