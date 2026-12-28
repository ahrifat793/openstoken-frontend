'use client';

import Link from 'next/link';
import { ResourceList } from '@/components/common/ResourceList';
import { EmptyState, inlineLinkClass, Tabs } from '@/components/ui';
import { useTabParam } from '@/hooks/useTabParam';
import { useText } from '@/i18n/LanguageProvider';
import type { Resource, Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { Job, JobPreparation, ResumeSummary } from '../types';
import { InterviewList, type InterviewListProps } from './InterviewList';
import { JobOverview } from './JobOverview';
import { JobSearch } from './JobSearch';
import { ResumeList } from './ResumeList';

export function JobsTabs({
    preparation,
    tasks,
    resumes,
    jobs,
    resources,
    canSeeAll,
    ...interviewProps
}: InterviewListProps & {
    preparation: JobPreparation;
    tasks: Task[];
    resumes: ResumeSummary[];
    jobs: Job[];
    /** Only those about career growth */
    resources: Resource[];
    /** Whether this user also has the resources page */
    canSeeAll: boolean;
}) {
    const text = useText().jobs;
    const [tab, setTab] = useTabParam('overview');
    return (
        <Tabs
            label={text.title}
            value={tab}
            onChange={setTab}
            tabs={[
                { id: 'overview', label: text.overview.tab, content: <JobOverview preparation={preparation} tasks={tasks} onOpen={setTab} /> },
                { id: 'resumes', label: text.resumes.tab, content: <ResumeList resumes={resumes} /> },
                { id: 'interviews', label: text.interview.tab, content: <InterviewList {...interviewProps} /> },
                { id: 'jobs', label: text.findTab, content: <JobSearch jobs={jobs} /> },
                {
                    id: 'resources',
                    label: text.resourcesTab,
                    content: (
                        <>
                            {resources.length ? (
                                <ResourceList items={resources} />
                            ) : (
                                <EmptyState title={text.noResources} description={text.noResourcesHint} />
                            )}
                            {canSeeAll ? (
                                <Link href="/app/resources" className={cn(inlineLinkClass, 'mt-3 inline-block')}>
                                    {text.allResources}
                                </Link>
                            ) : null}
                        </>
                    ),
                },
            ]}
        />
    );
}
