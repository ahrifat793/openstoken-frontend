import { api } from '@/lib/api';
import type { AiJob } from '@/lib/types';
import type { Course, CourseInput, Semester, SemesterInput } from './types';

export const createSemester = (semester: SemesterInput) => api.post<Semester>('/api/academic/semesters', semester);

export const updateSemester = (id: number, semester: SemesterInput) => api.patch<Semester>(`/api/academic/semesters/${id}`, semester);

export const addCourse = (semesterId: number, course: CourseInput) =>
    api.post<Course>(`/api/academic/semesters/${semesterId}/courses`, course);

/** Another semester_id moves the course to that semester */
export const updateCourse = (id: number, course: CourseInput & { semester_id: number }) =>
    api.patch<Course>(`/api/academic/courses/${id}`, course);

/** Its courses are deleted too */
export const deleteSemester = (id: number) => api.delete<{ message: string }>(`/api/academic/semesters/${id}`);

export const deleteCourse = (id: number) => api.delete<{ message: string }>(`/api/academic/courses/${id}`);

/** Only for a course at risk */
export const startImprovementPlan = (courseId: number) => api.post<AiJob>('/api/academic/plans', { course_id: courseId });
