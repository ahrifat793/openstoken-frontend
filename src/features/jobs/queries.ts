import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Job } from './types';

/** What can still be applied for, the best matches for this user first */
export const getOpenJobs = () => backendGet<Job[]>('/jobs?is_open=true');

/** For admins: also the ended ones, the newest first */
export const getAllJobs = () => backendGet<Job[]>('/jobs');
