/** Data of FastAPI that more than one feature needs */

export type Department = { id: number; name: string; short_name: string };
export type Skill = { id: number; name: string };
export type Menu = { id: number; name: string; slug: string; path: string; icon: string };

export type Role = 'student' | 'admin';

export type ProfileCourse = { course_code: string; course_name: string; semester_no: number; is_completed: boolean };

export type Profile = {
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    photo_url: string | null;
    department: Department | null;
    role: Role;
    joined_at: string;
    rating_points: number;
    /** Percent */
    progress: number;
    courses: ProfileCourse[];
};

/** What an admin sees of a user */
export type User = Omit<Profile, 'rating_points' | 'progress' | 'courses'> & { status: 'active' | 'inactive'; is_email_verified: boolean };

export type UserFilter = { search: string; role?: Role; status?: User['status']; page?: number };

/** A link to learn from */
export type Resource = {
    id: number;
    title: string;
    description: string | null;
    url: string;
    source_name: string | null;
    category: { id: number; name: string };
    is_featured: boolean;
    is_free: boolean;
};

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type StudentProfile = {
    /** False until the form is saved for the first time */
    is_filled: boolean;
    current_year: number | null;
    current_semester: number | null;
    skills: { name: string; level: SkillLevel }[];
    interests: string[];
    career_goal: string | null;
};

/** One bar of the graph. The CGPA is up to and including this semester. */
export type SemesterResult = { semester_no: number; name: string; gpa: number; cgpa: number };

type OverviewCourse = {
    id: number;
    semester_no: number;
    course_code: string;
    course_name: string;
    marks: number | null;
    attendance: number | null;
};
export type RiskCourse = OverviewCourse & { reasons: string[] };

/** The results of a student. FastAPI works out all of these numbers. */
export type AcademicOverview = {
    /** Null until there is a first result */
    cgpa: number | null;
    attendance: number | null;
    total_courses: number;
    completed_courses: number;
    /** Only semesters with a result */
    semesters: SemesterResult[];
    at_risk: RiskCourse[];
    best_semester: SemesterResult | null;
    perfect_attendance: OverviewCourse[];
};

export type Task = {
    id: number;
    title: string;
    description: string | null;
    category: 'study' | 'job';
    /** 2026-12-31 */
    due_date: string | null;
    /** Null while the task is not done */
    completed_at: string | null;
};

/** Made by the AI, from a goal of the student or for a course at risk */
export type Plan = {
    id: number;
    title: string;
    content: string;
    /** Only for an improvement plan. Null when the course was deleted. */
    course: { id: number; course_code: string; course_name: string } | null;
    tasks: Task[];
    created_at: string;
};

/** Work of the AI in the background */
export type AiJob = {
    id: string;
    status: 'running' | 'completed' | 'failed';
    /** When it is completed: the id of the new plan, analysis or interview, or of the scored resume */
    result_id: number | null;
    error: string | null;
};

/** The three steps to a first job: a resume, its score and a mock interview */
export type JobProgress = {
    percent: number;
    /** The most complete resume */
    resume_percent: number;
    has_job_score: boolean;
    has_mock_interview: boolean;
};

/** One page of a longer list */
export type Page<T> = { items: T[]; total: number; page: number; size: number };

export type Settings = { dark_mode: boolean; language: 'en' | 'bn'; email_notification: boolean };
