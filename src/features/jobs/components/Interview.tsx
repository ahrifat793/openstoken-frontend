'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AiJobStatus } from '@/components/common/AiJobStatus';
import { AiWarning } from '@/components/common/AiNotice';
import { AppPage } from '@/components/layout/AppShell';
import { Button, buttonClass, Card, eyebrowClass, inlineLinkClass, Pill, ProgressBar, TextareaField } from '@/components/ui';
import { useAiJob } from '@/hooks/useAiJob';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { sendAnswer } from '../mutations';
import type { InterviewQuestion, Interview as InterviewType } from '../types';

const longTextClass = 'm-0 text-[15px] leading-relaxed whitespace-pre-line text-os-text-soft';

/** One interview: the open question, or the result when all are answered. It can be left and continued later. */
export function Interview({ interview }: { interview: InterviewType }) {
    const text = useText().jobs.interview;
    const serverText = useServerText();
    const { answered, total_questions: total, total_score: score } = interview;
    const open = interview.questions.find((question) => question.answer === null);
    const reviewed = interview.questions.filter((question) => question.answer !== null);

    // After an answer the student first sees what the AI says about it, and at the end the result
    const news = useRef<HTMLDivElement>(null);
    const seen = useRef(answered);
    useEffect(() => {
        if (seen.current === answered) return;
        seen.current = answered;
        news.current?.focus({ preventScroll: true });
        news.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }, [answered]);
    const newsProps = { ref: news, tabIndex: -1, className: 'scroll-mt-20 outline-none' };

    return (
        <AppPage title={text.title} subtitle={serverText(interview.target_role)}>
            <Link href="/app/jobs?tab=interviews" className={inlineLinkClass}>
                ← {text.back}
            </Link>
            <div className="mt-4 grid max-w-3xl gap-4 [overflow-wrap:anywhere] sm:gap-6">
                {score === null ? (
                    <div>
                        <p className="m-0 mb-2 text-[14px] text-os-muted">{text.answered(answered, total)}</p>
                        <ProgressBar value={(100 * answered) / total} label={text.progress} />
                    </div>
                ) : (
                    <div {...newsProps}>
                        <Card className="p-5 sm:p-6">
                            <p className={eyebrowClass}>{text.total}</p>
                            <p className="m-0 mt-2 font-display text-[64px] leading-none font-semibold tracking-[-0.045em] text-os-text">
                                {Math.round(score)}
                                <span className="text-[22px] text-os-muted"> / 100</span>
                            </p>
                            <p className={`${longTextClass} mt-5`}>{interview.feedback}</p>
                            <Link href="/app/jobs?tab=interviews" className={buttonClass('primary', 'md', 'mt-5')}>
                                {text.another}
                            </Link>
                        </Card>
                    </div>
                )}
                {reviewed.map((question, index) => (
                    <div key={question.question_no} {...(score === null && index === reviewed.length - 1 ? newsProps : {})}>
                        <Review question={question} total={total} />
                    </div>
                ))}
                {open ? <OpenQuestion key={open.question_no} interviewId={interview.id} question={open} total={total} /> : null}
                <AiWarning />
            </div>
        </AppPage>
    );
}

function Review({ question: { question_no, question, answer, score, feedback }, total }: { question: InterviewQuestion; total: number }) {
    const text = useText().jobs.interview;
    return (
        <Card className="grid gap-4 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <p className={eyebrowClass}>{text.question(question_no, total)}</p>
                <Pill>{Math.round(score ?? 0)} / 100</Pill>
            </div>
            <h2 className="m-0 font-sans text-[16px] leading-relaxed font-medium tracking-normal text-os-text">{question}</h2>
            <div>
                <p className={`${eyebrowClass} mb-1.5`}>{text.yourAnswer}</p>
                <p className={longTextClass}>{answer}</p>
            </div>
            <div className="border-l-2 border-os-brand pl-4">
                <p className={`${eyebrowClass} mb-1.5`}>{text.feedback}</p>
                <p className={longTextClass}>{feedback}</p>
            </div>
        </Card>
    );
}

/** The same limit as in FastAPI */
const MAX_ANSWER = 3000;

function OpenQuestion({ interviewId, question, total }: { interviewId: number; question: InterviewQuestion; total: number }) {
    const { ai, jobs } = useText();
    const text = jobs.interview;
    // A long answer must not be lost by a reload, so it is also kept in this tab
    const draftKey = `interview-answer-${interviewId}-${question.question_no}`;
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState<string>();
    const job = useAiJob(`interview_${interviewId}`, () => sessionStorage.removeItem(draftKey));
    useEffect(() => setAnswer(sessionStorage.getItem(draftKey) ?? ''), [draftKey]);

    function submit(event: FormEvent) {
        event.preventDefault();
        setError(answer.trim() ? undefined : text.answerRequired);
        if (!answer.trim()) return document.getElementById('interview-answer')?.focus();
        void job.start(() => sendAnswer(interviewId, question.question_no, answer.trim()));
    }

    return (
        <Card>
            <form noValidate onSubmit={submit} className="grid gap-4 p-4 sm:p-5">
                <p className={eyebrowClass}>{text.question(question.question_no, total)}</p>
                <h2 className="m-0 text-[20px] leading-snug font-semibold text-os-text">{question.question}</h2>
                <TextareaField
                    id="interview-answer"
                    label={text.yourAnswer}
                    hint={text.answerHint}
                    rows={6}
                    maxLength={MAX_ANSWER}
                    readOnly={job.busy}
                    value={answer}
                    error={error}
                    onChange={(event) => {
                        setAnswer(event.target.value);
                        sessionStorage.setItem(draftKey, event.target.value);
                    }}
                />
                <AiJobStatus busy={job.busy} error={job.error} label={text.checking} />
                <Button type="submit" loading={job.busy} loadingLabel={text.wait} className="sm:justify-self-start">
                    {job.error?.canRetry ? ai.tryAgain : question.question_no === total ? text.finish : text.send}
                </Button>
            </form>
        </Card>
    );
}
