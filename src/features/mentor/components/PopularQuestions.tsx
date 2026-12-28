'use client';

import { BrandMark } from '@/components/layout/Brand';
import { buttonClass } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import type { PopularQuestion } from '../types';

/** The start of a new chat */
export function PopularQuestions({ questions, onAsk }: { questions: PopularQuestion[]; onAsk: (question: string) => void }) {
    const text = useText().mentor;
    const serverText = useServerText();
    return (
        <div className="my-auto animate-rise-in py-8 text-center">
            <BrandMark className="mx-auto size-20" />
            <h2 className="m-0 mt-4 font-display text-h3 font-semibold text-os-text">{text.start}</h2>
            <p className="m-0 mx-auto mt-2 max-w-md text-[15px] text-os-muted">{text.startHint}</p>
            <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
                {questions.map(({ id, question }) => (
                    <button
                        key={id}
                        type="button"
                        // In the language of the app, so the answer is in it too
                        onClick={() => onAsk(serverText(question))}
                        className={buttonClass('secondary', 'md', 'h-auto min-h-11 shrink px-4 py-2 whitespace-normal')}
                    >
                        {serverText(question)}
                    </button>
                ))}
            </div>
        </div>
    );
}
