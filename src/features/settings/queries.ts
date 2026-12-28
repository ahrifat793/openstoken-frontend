import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Settings } from '@/lib/types';

export const getSettings = () => backendGet<Settings>('/me/settings');
