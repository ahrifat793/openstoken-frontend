const SHAPE =
    /^Skills: (\d+)\/30\nProjects and experience: (\d+)\/30\nStructure: (\d+)\/20\nWriting: (\d+)\/20\n\nWhat is good:\n([\s\S]*?)\n\nWhat to improve:\n([\s\S]*)$/;

const itemsOf = (list: string) =>
    list
        .split(/^- /m)
        .map((item) => item.trim())
        .filter(Boolean);

/**
 * FastAPI keeps the whole feedback of a resume in one text. Takes it apart, so it can be shown in both languages.
 * Null when the text looks different, then it is shown as it is.
 */
export function readFeedback(feedback: string) {
    const found = SHAPE.exec(feedback);
    if (!found) return null;
    const [, skills, experience, structure, writing, good = '', improve = ''] = found;
    return {
        parts: [
            { name: 'skills', score: Number(skills), max: 30 },
            { name: 'experience', score: Number(experience), max: 30 },
            { name: 'structure', score: Number(structure), max: 20 },
            { name: 'writing', score: Number(writing), max: 20 },
        ] as const,
        good: itemsOf(good),
        improve: itemsOf(improve),
    };
}
