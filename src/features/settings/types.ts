export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

/** What the form sends */
export type StudentProfileInput = {
    current_year: number;
    current_semester: number;
    skills: { name: string; level: SkillLevel }[];
    interests: string[];
    career_goal: string | null;
};

export type StudentProfile = Omit<StudentProfileInput, 'current_year' | 'current_semester'> & {
    /** False until the form is saved for the first time */
    is_filled: boolean;
    current_year: number | null;
    current_semester: number | null;
};
