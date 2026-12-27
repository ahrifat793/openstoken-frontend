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
