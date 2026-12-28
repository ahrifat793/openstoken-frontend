import type { JobProgress, SkillLevel } from '@/lib/types';

export type SkillItem = { name: string; level: SkillLevel };

/** FastAPI also sends the next tasks, but the task list needs all of them and gets its own */
export type Dashboard = {
    progress: {
        percent: number;
        is_profile_filled: boolean;
        total_tasks: number;
        completed_tasks: number;
        job_preparation: JobProgress;
    };
    rating_points: number;
    skills: SkillItem[];
};
