'use client';

import Link from 'next/link';
import { ResourceList } from '@/components/common/ResourceList';
import { EmptyState, inlineLinkClass, Tabs } from '@/components/ui';
import { useTabParam } from '@/hooks/useTabParam';
import { useText } from '@/i18n/LanguageProvider';
import type { Resource } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { Job } from '../types';
import { JobSearch } from './JobSearch';

export function JobsTabs({
    jobs,
    resources,
    canSeeAll,
}: {
    jobs: Job[];
    /** Only those about career growth */
    resources: Resource[];
    /** Whether this user also has the resources page */
    canSeeAll: boolean;
}) {
    const text = useText().jobs;
    const [tab, setTab] = useTabParam('jobs');
    return (
        <Tabs
            label={text.title}
            value={tab}
            onChange={setTab}
            tabs={[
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
