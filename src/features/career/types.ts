/** What the form sends */
export type CareerInput = {
    academic_level: string;
    interests: string[];
    favorite_subjects: string[];
    skills: string[];
    /** Null when the student is not sure */
    career_goal: string | null;
};

export type CareerSummary = { id: number; top_career: string; total_score: number; created_at: string };

export type CareerAnalysis = CareerInput & {
    id: number;
    /** Out of 100, for the first career */
    total_score: number;
    /** The summary, then each career with its reason and skills, see readAnalysis.ts */
    analysis: string;
    /** The best match first */
    careers: { rank: number; career_name: string }[];
    created_at: string;
};
