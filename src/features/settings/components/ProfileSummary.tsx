import { Card, CardHeader, Pill, StatCard } from '@/components/ui';
import { useText } from '@/i18n/LanguageProvider';
import type { Profile } from '@/lib/types';

/** What the user has done so far: progress, points and courses */
export function ProfileSummary({ profile }: { profile: Profile }) {
    const text = useText().settings.profile;
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <StatCard label={text.progress} value={`${profile.progress}%`} hint={text.progressHint} progress={profile.progress} />
                <StatCard label={text.points} value={String(profile.rating_points)} hint={text.pointsHint} />
            </div>
            <Card>
                <CardHeader title={text.courses} sub={text.coursesHint} />
                {profile.courses.length ? (
                    <ul className="m-0 list-none divide-y divide-os-border-soft p-0">
                        {profile.courses.map((course) => (
                            <li key={`${course.semester_no}-${course.course_code}`} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
                                <div className="min-w-0">
                                    <p className="m-0 text-[15px] [overflow-wrap:anywhere] text-os-text">{course.course_name}</p>
                                    <p className="m-0 text-[13px] text-os-muted">
                                        {course.course_code} · {text.semester(course.semester_no)}
                                    </p>
                                </div>
                                <Pill tone={course.is_completed ? 'success' : 'neutral'}>{course.is_completed ? text.completed : text.running}</Pill>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="m-0 px-4 py-6 text-[14px] text-os-muted sm:px-5">{text.noCourses}</p>
                )}
            </Card>
        </>
    );
}
