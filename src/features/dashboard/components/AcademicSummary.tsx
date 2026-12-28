'use client';

import Link from 'next/link';
import { RiskList } from '@/components/common/RiskList';
import { BarChart, Card, CardHeader, inlineLinkClass } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import type { AcademicOverview } from '@/lib/types';

/** The CGPA graph */
export function CgpaCard({ overview }: { overview: AcademicOverview }) {
    const { dashboard: text, academic } = useText();
    return (
        <Card>
            <CardHeader title={text.cgpa} sub={text.cgpaHint}>
                <Link href="/app/academic" className={inlineLinkClass}>
                    {overview.semesters.length ? text.seeAll : text.addResults}
                </Link>
            </CardHeader>
            {overview.semesters.length ? (
                <div className="p-4 sm:p-5">
                    <BarChart
                        label={`${text.cgpa}, ${text.cgpaHint}`}
                        points={overview.semesters.map((item) => ({ label: academic.short(item.semester_no), value: item.cgpa }))}
                        max={4}
                        format={(value) => value.toFixed(2)}
                    />
                </div>
            ) : (
                <p className="m-0 px-4 py-8 text-[15px] text-os-muted sm:px-5">{text.noCgpa}</p>
            )}
        </Card>
    );
}

export function RiskCard({ overview }: { overview: AcademicOverview }) {
    const text = useText().academic;
    return (
        <Card>
            <CardHeader title={text.riskTitle} sub={overview.at_risk.length ? text.riskHint : text.noRisk} />
            <RiskList courses={overview.at_risk} />
        </Card>
    );
}
