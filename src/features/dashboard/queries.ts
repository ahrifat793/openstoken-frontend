import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Dashboard } from './types';

export const getDashboard = () => backendGet<Dashboard>('/dashboard');
