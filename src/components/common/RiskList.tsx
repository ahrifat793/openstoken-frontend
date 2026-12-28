'use client';

import { Pill } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { RiskCourse } from '@/lib/types';

/** Courses with low marks or low attendance, with the reason */
export function RiskList({ courses }: { courses: RiskCourse[] }) {
    const text = useText().academic;
    const serverText = useServerText();
    return (
        <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
            {courses.map((course) => (
                <li key={course.id} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                        <p className="m-0 text-[15px] font-medium text-os-text">{course.course_name}</p>
                        <p className="m-0 mt-0.5 text-[13px] text-os-muted">{course.reasons.map(serverText).join(', ')}</p>
                    </div>
                    <Pill tone="danger">{text.atRisk}</Pill>
                </li>
            ))}
        </ul>
    );
}
