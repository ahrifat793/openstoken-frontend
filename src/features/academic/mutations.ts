import { api } from '@/lib/api';
import type { Course, CourseInput, Semester, SemesterInput } from './types';

export const createSemester = (semester: SemesterInput) => api.post<Semester>('/api/academic/semesters', semester);

export const updateSemester = (id: number, semester: SemesterInput) => api.patch<Semester>(`/api/academic/semesters/${id}`, semester);

export const addCourse = (semesterId: number, course: CourseInput) =>
    api.post<Course>(`/api/academic/semesters/${semesterId}/courses`, course);

/** Another semester_id moves the course to that semester */
export const updateCourse = (id: number, course: CourseInput & { semester_id: number }) =>
    api.patch<Course>(`/api/academic/courses/${id}`, course);
