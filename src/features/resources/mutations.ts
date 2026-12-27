import { api } from '@/lib/api';
import type { Resource } from '@/lib/types';
import type { ResourceInput } from './types';

export const createResource = (resource: ResourceInput) => api.post<Resource>('/api/resources', resource);

export const updateResource = (id: number, changes: Partial<ResourceInput>) => api.patch<Resource>(`/api/resources/${id}`, changes);

export const deleteResource = (id: number) => api.delete<{ message: string }>(`/api/resources/${id}`);
