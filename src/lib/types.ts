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

/** One page of a longer list */
export type Page<T> = { items: T[]; total: number; page: number; size: number };

export type Settings = { dark_mode: boolean; language: 'en' | 'bn'; email_notification: boolean };
