import 'server-only';
import { cache } from 'react';
import { backendGet } from '@/lib/server/backend';
import type { Settings } from '@/lib/types';
import type { StudentProfile } from './types';

export const getSettings = () => backendGet<Settings>('/me/settings');

/** The layout of the app needs it too */
export const getStudentProfile = cache(() => backendGet<StudentProfile>('/me/student-profile'));
