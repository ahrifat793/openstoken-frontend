'use client';

import Link from 'next/link';
import { Card, CardHeader } from '@/components/ui';
import { useLang, useText } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CareerSummary } from '../types';

export function CareerHistory({ analyses, openId }: { analyses: CareerSummary[]; openId?: number }) {
    const text = useText().career;
    const lang = useLang();
    if (!analyses.length) return null;
    return (
        <Card>
            <CardHeader title={text.history} sub={text.historyHint} />
            <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                {analyses.map((analysis) => (
                    <li key={analysis.id}>
                        <Link
                            href={`/app/career?analysis=${analysis.id}`}
                            aria-current={analysis.id === openId ? 'page' : undefined}
                            className={cn(
                                'flex items-center justify-between gap-4 border-l-2 py-3.5 pr-4 pl-3.5 transition hover:bg-os-elevated focus-visible:-outline-offset-2 sm:pr-5 sm:pl-[18px]',
                                analysis.id === openId ? 'border-os-brand' : 'border-transparent',
                            )}
                        >
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                                <span className="block text-[15px] font-medium text-os-text">{analysis.top_career}</span>
                                <span className="mt-0.5 block text-[13px] text-os-muted">{formatDate(lang, analysis.created_at)}</span>
                            </span>
                            <span className="shrink-0 text-[14px] text-os-muted tabular-nums">{analysis.total_score} / 100</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
