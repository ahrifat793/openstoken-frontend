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

/** One bar of the graph. The CGPA is up to and including this semester. */
export type SemesterResult = { semester_no: number; name: string; gpa: number; cgpa: number };

type OverviewCourse = Pick<Course, 'id' | 'course_code' | 'course_name' | 'marks' | 'attendance'> & { semester_no: number };

/** FastAPI works out all of these numbers */
export type Overview = {
    /** Null until there is a first result */
    cgpa: number | null;
    attendance: number | null;
    total_courses: number;
    completed_courses: number;
    /** Only semesters with a result */
    semesters: SemesterResult[];
    at_risk: (OverviewCourse & { reasons: string[] })[];
    best_semester: SemesterResult | null;
    perfect_attendance: OverviewCourse[];
};

export type Activity = { id: number; type: string; title: string; created_at: string };
