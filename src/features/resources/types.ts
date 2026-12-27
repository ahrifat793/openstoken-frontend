import type { Resource } from '@/lib/types';

export type Category = Resource['category'];
export type SocialLink = { platform: string; url: string };

export type ResourceInput = Omit<Resource, 'id' | 'category'> & { category_id: number };
