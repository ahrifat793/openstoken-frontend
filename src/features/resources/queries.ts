import 'server-only';
import { backendGet } from '@/lib/server/backend';
import type { Category, SocialLink } from './types';

export const getCategories = () => backendGet<Category[]>('/resource-categories');

export const getSocialLinks = () => backendGet<SocialLink[]>('/social-links');
