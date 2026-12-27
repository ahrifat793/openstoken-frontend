import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Activity, Overview, Semester } from './types';

export const getOverview = () => backendGet<Overview>('/academic/overview');

/** With their courses, the first semester first */
export const getSemesters = () => backendGet<Semester[]>('/academic/semesters');

/** The last ten things the student did, the newest first */
export const getActivities = () => backendGet<Activity[]>('/academic/activities');
