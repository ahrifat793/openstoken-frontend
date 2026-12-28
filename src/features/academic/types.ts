export type Course = {
    id: number;
    semester_id: number;
    course_code: string;
    course_name: string;
    credit: number;
    /** Percent. Null while the result is not out yet. */
    marks: number | null;
    grade: string | null;
    grade_point: number | null;
    /** Percent */
    attendance: number | null;
    is_completed: boolean;
};

export type CourseInput = Pick<Course, 'course_code' | 'course_name' | 'credit' | 'marks' | 'attendance'>;

export type Semester = { id: number; semester_no: number; name: string; courses: Course[] };
export type SemesterInput = Pick<Semester, 'semester_no' | 'name'>;

export type Activity = { id: number; type: string; title: string; created_at: string };
