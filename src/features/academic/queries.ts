import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Plan } from '@/lib/types';
import type { Activity, Semester } from './types';

/** With their courses, the first semester first */
export const getSemesters = () => backendGet<Semester[]>('/academic/semesters');

/** The last ten things the student did, the newest first */
export const getActivities = () => backendGet<Activity[]>('/academic/activities');

/** The newest first */
export const getImprovementPlans = () => backendGet<Plan[]>('/ai/improvement-plans');
