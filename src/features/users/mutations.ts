import { api } from '@/lib/api';
import type { Role, User } from '@/lib/types';

type UserInput = { full_name: string; role: Role; department_id: number | null };

export const createUser = (user: UserInput & { email: string }) => api.post<User>('/api/users', user);

export const updateUser = (id: number, changes: Partial<UserInput & { status: User['status'] }>) => api.patch<User>(`/api/users/${id}`, changes);

export const deleteUser = (id: number) => api.delete<{ message: string }>(`/api/users/${id}`);
