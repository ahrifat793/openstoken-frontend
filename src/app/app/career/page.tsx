import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoAccess } from '@/components/layout/NoAccess';
import { Career } from '@/features/career/components/Career';
import { getAnalyses, getAnalysis } from '@/features/career/queries';
import { rowId, type SearchParams } from '@/lib/server/params';
import { hasReadAiNotice, readText } from '@/lib/server/preferences';
import { canOpen, getProfile, getSkills, getStudentProfile } from '@/lib/server/queries';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).career.title };
}

export default async function CareerPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await canOpen('career'))) return <NoAccess />;
    const { analysis: wanted } = await searchParams;
    const id = rowId(wanted);
    if (wanted !== undefined && !id) notFound();
    const [{ id: userId }, student, skills, analyses, analysis, canOpenMentor] = await Promise.all([
        getProfile(),
        getStudentProfile(),
        getSkills(),
        getAnalyses(),
        id ? getAnalysis(id) : undefined,
        canOpen('mentor'),
    ]);
    return (
        <Career
            // Another result starts anew, for example not with its answers open
            key={analysis?.id ?? 'form'}
            userId={userId}
            hasReadNotice={await hasReadAiNotice(userId)}
            analysis={analysis}
            analyses={analyses}
            fromProfile={{
                academic_level: student.current_semester ? `Semester ${student.current_semester}` : '',
                interests: student.interests,
                favorite_subjects: [],
                skills: student.skills.map((skill) => skill.name),
                career_goal: student.career_goal,
            }}
            skills={skills.sort((a, b) => a.id - b.id).map((skill) => skill.name)}
            canOpenMentor={canOpenMentor}
        />
    );
}
