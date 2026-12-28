'use client';

import { useText } from '@/i18n/LanguageProvider';
import type { ResumeContent } from '../types';

/** The same parts, order and English titles as in the PDF of FastAPI */
const SECTIONS = [
    ['summary', 'Summary'],
    ['education', 'Education'],
    ['skills', 'Skills'],
    ['projects', 'Projects'],
    ['experience', 'Experience'],
] as const;

/** Always white paper, also in the dark theme */
export function ResumePreview({ content }: { content: ResumeContent }) {
    const text = useText().jobs.builder;
    return (
        <article
            aria-label={text.preview}
            className="border border-os-border bg-white p-6 text-[13px] leading-relaxed [overflow-wrap:anywhere] text-os-paper-ink sm:p-8"
        >
            <h3 className="m-0 text-[24px] leading-tight font-semibold">{content.name.trim() || text.yourName}</h3>
            <p className="m-0 mt-1 opacity-70">{[content.email, content.phone].filter((part) => part.trim()).join('  |  ')}</p>
            {SECTIONS.map(([key, title]) =>
                content[key].trim() ? (
                    <section key={key} className="mt-5 border-t border-black/15 pt-3">
                        <h4 lang="en" className="m-0 text-[14px] font-semibold tracking-[-0.01em]">
                            {title}
                        </h4>
                        <p className="m-0 mt-1 whitespace-pre-line">{content[key].trim()}</p>
                    </section>
                ) : null,
            )}
        </article>
    );
}
