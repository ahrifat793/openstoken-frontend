import type { JobProgress } from '@/lib/types';

export type JobType = 'job' | 'internship';

export type Job = {
    id: number;
    title: string;
    company: string;
    type: JobType;
    description: string | null;
    apply_url: string;
    /** 2026-12-31. The last day itself still counts as open. */
    deadline: string;
    is_open: boolean;
    /** The job matches the skills or the career goal of this user */
    suits_you: boolean;
};

export type JobInput = Pick<Job, 'title' | 'company' | 'type' | 'description' | 'apply_url' | 'deadline'>;

/** The parts of a resume that is made here. When none is empty, the resume is complete. */
export type ResumeContent = {
    name: string;
    email: string;
    phone: string;
    summary: string;
    education: string;
    skills: string;
    projects: string;
    experience: string;
};

export type ResumeSummary = {
    id: number;
    title: string;
    source: 'built' | 'uploaded';
    percent: number;
    is_completed: boolean;
    job_score: number | null;
    updated_at: string;
};

export type Resume = ResumeSummary & {
    /** Null for an uploaded resume */
    content: ResumeContent | null;
    score_feedback: string | null;
};

/** Only the parts that are sent change */
export type ResumeChanges = { title?: string; content?: Partial<ResumeContent> };

export type JobPreparation = {
    progress: JobProgress;
    /** The newest score of any resume */
    job_score: number | null;
    suggested_jobs: Job[];
};
