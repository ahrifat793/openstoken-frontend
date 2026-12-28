import type { StudentProfile } from '@/lib/types';

/** What the form sends */
export type StudentProfileInput = Omit<StudentProfile, 'is_filled' | 'current_year' | 'current_semester'> & {
    current_year: number;
    current_semester: number;
};
