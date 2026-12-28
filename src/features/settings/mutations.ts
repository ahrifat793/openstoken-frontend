import { api } from '@/lib/api';
import type { Profile, StudentProfile } from '@/lib/types';
import type { StudentProfileInput } from './types';

export const updateProfile = (changes: { full_name: string; department_id: number | null; phone: string }) =>
    api.patch<Profile>('/api/settings/profile', changes);

export function changePhoto(photo: File) {
    const form = new FormData();
    form.set('photo', photo);
    return api.put<Profile>('/api/settings/photo', form);
}

export const changePassword = (current_password: string, new_password: string) =>
    api.put<{ message: string }>('/api/settings/password', { current_password, new_password });

export const saveStudentProfile = (profile: StudentProfileInput) => api.put<StudentProfile>('/api/settings/student-profile', profile);
