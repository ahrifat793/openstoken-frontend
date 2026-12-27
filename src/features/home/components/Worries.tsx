'use client';

import { Check } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Collapse, eyebrowClass, Pill, ProgressBar, Swap } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';

function Meter({ label, value }: { label: string; value: number }) {
    return (
        <li>
            <p className="m-0 mb-2 flex justify-between gap-3 text-[15px]">
                <span className="text-os-text">{label}</span>
                <span className="text-os-muted tabular-nums">{value}%</span>
            </p>
            <ProgressBar value={value} label={label} />
        </li>
    );
}

function Ticks({ items }: { items: string[] }) {
    return (
        <ul className="m-0 grid list-none gap-3 p-0">
            {items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] text-os-text">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-os-brand" />
                    {item}
                </li>
            ))}
        </ul>
    );
}

type Worry = { id: string; worry: string; answer: string; example: ReactNode };

/** What a student worries about, and what the app gives for it */
export function Worries() {
    const text = useText().home.worries;
    const { career, cgpa, resume, interview } = text;
    const [openId, setOpenId] = useState('career');

    const worries: Worry[] = [
        {
            id: 'career',
            ...career,
            example: (
                <ul className="m-0 grid list-none gap-5 p-0">
                    <Meter label={career.softwareEngineer} value={86} />
                    <Meter label={career.mlEngineer} value={79} />
                    <Meter label={career.dataScientist} value={71} />
                </ul>
            ),
        },
        {
            id: 'cgpa',
            ...cgpa,
            example: (
                <>
                    <div className="mb-5 flex items-center justify-between gap-4 border-b border-os-border pb-5">
                        <div>
                            <p className="m-0 text-[15px] font-medium text-os-text">{cgpa.course}</p>
                            <p className="m-0 text-[13px] text-os-muted">{cgpa.reason}</p>
                        </div>
                        <Pill tone="danger">{cgpa.atRisk}</Pill>
                    </div>
                    <Ticks items={[cgpa.tip1, cgpa.tip2, cgpa.tip3]} />
                </>
            ),
        },
        {
            id: 'resume',
            ...resume,
            example: (
                <>
                    <p className="m-0 font-display text-[44px] leading-none font-semibold tracking-[-0.04em] text-os-text">
                        72<span className="text-[20px] text-os-muted"> / 100</span>
                    </p>
                    <p className="m-0 mt-2 mb-5 text-[14px] text-os-muted">{resume.score}</p>
                    <Ticks items={[resume.tip1, resume.tip2, resume.tip3]} />
                </>
            ),
        },
        {
            id: 'interview',
            ...interview,
            example: (
                <div className="grid gap-4">
                    <p className="m-0 border border-os-border bg-os-elevated px-4 py-3 text-[15px] text-os-text">{interview.question}</p>
                    <p className="m-0 ml-8 border border-os-brand-border bg-os-brand-soft-bg px-4 py-3 text-[15px] text-os-text">{interview.reply}</p>
                    <Ticks items={[interview.tip1, interview.tip2]} />
                </div>
            ),
        },
    ];
    const active = worries.find((item) => item.id === openId)!;
    const panel = (item: Worry) => (
        <>
            <p className="m-0 text-lede text-os-text">{item.answer}</p>
            <div className="mt-6 border border-os-border bg-os-card p-5 sm:p-6">
                <p className={cn(eyebrowClass, 'mb-5')}>{text.example}</p>
                {item.example}
            </div>
        </>
    );

    return (
        <div className="grid lg:grid-cols-2 lg:gap-16 xl:gap-24">
            <ul className="m-0 list-none border-b border-os-border p-0 lg:self-start">
                {worries.map((item) => {
                    const open = item.id === openId;
                    return (
                        <li key={item.id} className="border-t border-os-border">
                            <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => setOpenId(item.id)}
                                className={cn(
                                    'w-full border-l-2 py-6 pl-5 text-left font-display! text-h3! font-semibold! normal-case! transition-[color,border-color,padding] duration-200',
                                    open ? 'border-os-brand text-os-text' : 'border-transparent pl-0 text-os-muted hover:text-os-text',
                                )}
                            >
                                {item.worry}
                            </button>
                            <div className="lg:hidden">
                                <Collapse open={open}>
                                    <div className="pb-8">{panel(item)}</div>
                                </Collapse>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <div aria-live="polite" className="min-h-[27rem] max-lg:hidden">
                <Swap id={active.id}>{panel(active)}</Swap>
            </div>
        </div>
    );
}
