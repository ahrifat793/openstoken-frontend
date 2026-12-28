'use client';

import Link from 'next/link';
import { Card, CardHeader, inlineLinkClass, Pill } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { SkillItem } from '../types';

export function SkillSummary({ skills }: { skills: SkillItem[] }) {
    const { dashboard: text, settings } = useText();
    const serverText = useServerText();
    return (
        <Card>
            <CardHeader title={text.skills} sub={text.skillsHint}>
                <Link href="/app/settings?tab=student" className={inlineLinkClass}>
                    {text.update}
                </Link>
            </CardHeader>
            {skills.length ? (
                <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                    {skills.map((skill) => (
                        <li key={skill.name} className="flex items-center justify-between gap-4 px-4 py-3 text-[15px] text-os-text sm:px-5">
                            <span className="min-w-0 [overflow-wrap:anywhere]">{serverText(skill.name)}</span>
                            <Pill tone={skill.level === 'advanced' ? 'success' : skill.level === 'intermediate' ? 'neutral' : 'quiet'}>
                                {settings.student.levels[skill.level]}
                            </Pill>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="m-0 px-4 py-8 text-[15px] text-os-muted sm:px-5">{text.noSkills}</p>
            )}
        </Card>
    );
}
