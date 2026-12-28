'use client';

import Link from 'next/link';
import { AiWarning } from '@/components/common/AiNotice';
import { Button, buttonClass, Card, CardHeader, eyebrowClass, Pill, ProgressBar } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import { readAnalysis } from '../readAnalysis';
import type { CareerAnalysis } from '../types';

const longTextClass = 'text-[15px] leading-relaxed whitespace-pre-line text-os-text-soft';

export function CareerResult({ analysis, canOpenMentor, onEdit }: { analysis: CareerAnalysis; canOpenMentor: boolean; onEdit: () => void }) {
    const { career, dashboard } = useText();
    const text = career.result;
    const parts = readAnalysis(analysis);

    return (
        <div className="grid gap-4 [overflow-wrap:anywhere] sm:gap-6">
            <Card>
                <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
                    <div>
                        <p className={eyebrowClass}>{text.score}</p>
                        <p className="m-0 mt-2 font-display text-[64px] leading-none font-semibold tracking-[-0.045em] text-os-text">
                            {analysis.total_score}
                            <span className="text-[22px] text-os-muted"> / 100</span>
                        </p>
                        <ProgressBar value={analysis.total_score} label={text.score} className="mt-4" />
                    </div>
                    <div className="md:border-l md:border-os-border md:pl-10">
                        <h2 className="m-0 text-h3 font-semibold text-os-text">{text.best(analysis.careers[0]!.career_name)}</h2>
                        <p className={`m-0 mt-3 max-w-2xl ${longTextClass}`}>{parts?.summary ?? analysis.analysis}</p>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                            {canOpenMentor ? (
                                <Link href="/app/mentor" className={buttonClass()}>
                                    {dashboard.askMentor}
                                </Link>
                            ) : null}
                            <Button variant="secondary" onClick={onEdit}>
                                {text.change}
                            </Button>
                        </div>
                        <AiWarning className="mt-4" />
                    </div>
                </div>
            </Card>

            {parts ? (
                <Card>
                    <CardHeader title={text.top} sub={text.topHint} />
                    <ol className="m-0 list-none divide-y divide-os-border-soft p-0">
                        {parts.careers.map(({ name, reason, skills }, index) => (
                            <li key={name} className="grid gap-x-10 gap-y-4 px-4 py-5 sm:px-5 lg:grid-cols-2">
                                <div className="flex gap-4">
                                    <span className="pt-1 font-mono text-[14px] text-os-brand">{index + 1}</span>
                                    <div className="min-w-0">
                                        <h3 className="m-0 font-display text-[18px] font-semibold tracking-[-0.03em] text-os-text">{name}</h3>
                                        <p className={`m-0 mt-2 ${longTextClass}`}>{reason}</p>
                                    </div>
                                </div>
                                {skills.length ? (
                                    <div className="max-lg:pl-6">
                                        <p className={eyebrowClass}>{text.toLearn}</p>
                                        <ul className="m-0 mt-2.5 flex list-none flex-wrap gap-2 p-0">
                                            {skills.map((skill, position) => (
                                                <li key={position}>
                                                    <Pill>
                                                        <span className="whitespace-normal">{skill}</span>
                                                    </Pill>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : null}
                            </li>
                        ))}
                    </ol>
                </Card>
            ) : null}
        </div>
    );
}
