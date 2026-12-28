import 'server-only';
import { backendFind, backendGet } from '@/lib/server/backend';
import type { Interview, InterviewSummary, Job, JobPreparation, Resume, ResumeSummary } from './types';

/** What can still be applied for, the best matches for this user first */
export const getOpenJobs = () => backendGet<Job[]>('/jobs?is_open=true');

/** For admins: also the ended ones, the newest first */
export const getAllJobs = () => backendGet<Job[]>('/jobs');

export const getJobPreparation = () => backendGet<JobPreparation>('/job-preparation');

/** The last changed one first */
export const getResumes = () => backendGet<ResumeSummary[]>('/resumes');

export const getResume = (id: number) => backendFind<Resume>(`/resumes/${id}`);

/** The newest first */
export const getInterviews = () => backendGet<InterviewSummary[]>('/ai/interviews');

export const getInterview = (id: number) => backendFind<Interview>(`/ai/interviews/${id}`);
