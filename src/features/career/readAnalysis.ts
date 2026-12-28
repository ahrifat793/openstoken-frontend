import type { CareerAnalysis } from './types';

const SKILLS = '\nSkills to learn: ';

/**
 * FastAPI keeps the whole answer of the AI in one text: the summary, then "1. Data analyst", the reason and the skills.
 * Takes it apart again. Null when the text looks different, then it is shown as it is.
 */
export function readAnalysis({ analysis, careers }: Pick<CareerAnalysis, 'analysis' | 'careers'>) {
    let rest = analysis;
    const parts: string[] = [];
    for (const { rank, career_name } of careers) {
        const title = `\n\n${rank}. ${career_name}\n`;
        const start = rest.indexOf(title);
        if (start < 0) return null;
        parts.push(rest.slice(0, start));
        rest = rest.slice(start + title.length);
    }
    const [summary = '', ...texts] = [...parts, rest];
    return {
        summary,
        careers: careers.map(({ career_name }, index) => {
            const [reason = '', skills = ''] = texts[index]!.split(SKILLS);
            return { name: career_name, reason, skills: skills.split(', ').filter(Boolean) };
        }),
    };
}
