'use client';

import { useState } from 'react';
import { SearchField } from '@/components/common/SearchField';
import { Button, Card, EmptyState, FilterTabs, Swap } from '@/components/ui';
import { useAddress } from '@/hooks/useAddress';
import { useText } from '@/i18n/LanguageProvider';
import { includesText } from '@/lib/utils';
import type { Job, JobType } from '../types';
import { JobList } from './JobList';

const TYPES = ['all', 'job', 'internship'] as const;

/** Open jobs and internships. FastAPI already puts the best matches first. */
export function JobSearch({ jobs }: { jobs: Job[] }) {
    const { jobs: text, table } = useText();
    const { params, setAddress } = useAddress();
    const search = params.get('search') ?? '';
    const type = TYPES.find((name) => name === params.get('type')) ?? 'all';
    const [searchBox, setSearchBox] = useState({ key: 0, value: search });

    const matching = jobs.filter((job) => includesText(search, job.title, job.company));
    const ofType = (wanted: JobType | 'all') => matching.filter((job) => wanted === 'all' || job.type === wanted);
    const found = ofType(type);

    if (!jobs.length) return <EmptyState title={text.empty} description={text.emptyHint} />;
    return (
        <>
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <FilterTabs
                    label={text.type}
                    value={type}
                    onChange={(next) => setAddress({ type: next === 'all' ? undefined : next })}
                    options={[
                        { value: 'all', label: table.all, count: matching.length },
                        { value: 'job', label: text.jobs, count: ofType('job').length },
                        { value: 'internship', label: text.internships, count: ofType('internship').length },
                    ]}
                />
                <SearchField
                    key={searchBox.key}
                    label={text.search}
                    value={searchBox.value}
                    onSearch={(next) => setAddress({ search: next })}
                    className="md:w-72"
                />
            </div>
            <Swap id={found.length ? type : 'empty'}>
                {found.length ? (
                    <Card>
                        <JobList jobs={found} />
                    </Card>
                ) : (
                    <EmptyState title={text.none} description={text.noneHint}>
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setAddress({ type: undefined, search: undefined });
                                setSearchBox({ key: searchBox.key + 1, value: '' });
                            }}
                        >
                            {table.clear}
                        </Button>
                    </EmptyState>
                )}
            </Swap>
        </>
    );
}
