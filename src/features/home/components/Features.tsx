import Link from 'next/link';
import { buttonClass, Reveal } from '@/components/ui';
import { readText } from '@/lib/server/preferences';
import { cn } from '@/lib/utils';
import { container, sectionPad } from '../styles';
import { Worries } from './Worries';

/** Everything under the first screen: the worries, the three steps, the questions and the last call */
export async function Features() {
    const { worries, steps, questions, closing, createYourAccount, signIn } = (await readText()).home;
    return (
        <>
            <section id="help" className={cn(sectionPad, 'border-t border-os-border')}>
                <div className={container}>
                    <Reveal>
                        <h2 className="m-0 mb-[clamp(2rem,4vw,3.5rem)] max-w-[18em] text-h2 font-semibold text-os-text">{worries.title}</h2>
                        <Worries />
                    </Reveal>
                </div>
            </section>

            {/* bg-os-text and text-os-bg are the colours of the other theme: cream in dark, black in light */}
            <section id="start" className={cn(sectionPad, 'bg-os-text text-os-bg')}>
                <div className={container}>
                    <Reveal>
                        <h2 className="m-0 max-w-[16em] text-h2 font-semibold">{steps.title}</h2>
                        <ol className="m-0 mt-[clamp(2rem,4vw,3.5rem)] grid list-none gap-8 p-0 md:grid-cols-3 md:gap-10">
                            {[steps.join, steps.profile, steps.plan].map((step) => (
                                <li key={step.number} className="border-t-2 border-os-brand pt-5">
                                    <span className="font-mono text-[14px]">{step.number}</span>
                                    <h3 className="m-0 mt-4 text-[22px] leading-tight font-semibold">{step.title}</h3>
                                    <p className="m-0 mt-3 max-w-sm text-[16px] leading-relaxed opacity-80">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </div>
            </section>

            <section id="questions" className={sectionPad}>
                <div className={cn(container, 'grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16')}>
                    <Reveal>
                        <h2 className="m-0 text-h2 font-semibold text-os-text">{questions.title}</h2>
                    </Reveal>
                    <Reveal className="border-b border-os-border">
                        {[questions.who, questions.trust, questions.results, questions.apply].map(({ question, answer }) => (
                            <details key={question} className="group border-t border-os-border">
                                <summary className="flex list-none items-center justify-between gap-6 py-5 font-display text-[18px] font-semibold tracking-[-0.02em] text-os-text [&::-webkit-details-marker]:hidden">
                                    {question}
                                    <span
                                        aria-hidden
                                        className="shrink-0 font-mono text-xl leading-none text-os-brand transition-transform duration-200 group-open:rotate-45"
                                    >
                                        +
                                    </span>
                                </summary>
                                <p className="m-0 max-w-[40rem] animate-rise-in pb-6 text-[16px] leading-relaxed text-os-muted">{answer}</p>
                            </details>
                        ))}
                    </Reveal>
                </div>
            </section>

            <section className="bg-os-brand">
                <div className={cn(container, sectionPad, 'flex flex-col gap-8 md:flex-row md:items-end md:justify-between')}>
                    <h2 className="m-0 max-w-[13em] text-h2 font-semibold">{closing.title}</h2>
                    <div className="shrink-0">
                        <Link
                            href="/register"
                            className={buttonClass(
                                'primary',
                                'md',
                                'h-12 w-full bg-os-paper-ink px-7 text-os-on-media hover:bg-os-paper-ink hover:opacity-85 focus-visible:ring-os-paper-ink focus-visible:ring-offset-os-brand',
                            )}
                        >
                            {createYourAccount}
                        </Link>
                        <p className="m-0 mt-4 text-[15px]">
                            {closing.haveAccount}{' '}
                            <Link href="/login" className="font-medium underline decoration-2 underline-offset-4">
                                {signIn}
                            </Link>
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}
