'use client';

import {
    useEffect,
    useRef,
    useState,
    type InputHTMLAttributes,
    type KeyboardEvent,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';
import { useText } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Collapse } from './Feedback';
import { authFieldClass, fieldClass, fieldLabelClass, inlineLinkClass, textareaClass } from './styles';

type FieldInfo = { id: string; label: string; error?: string; hint?: ReactNode; labelAction?: ReactNode };

/** A label, an input, and the error or hint under it */
function Field({ id, label, error, hint, labelAction, children }: FieldInfo & { children: ReactNode }) {
    return (
        <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className={fieldLabelClass}>
                    {label}
                </label>
                {labelAction}
            </div>
            <div className={error ? 'animate-shake' : undefined}>
                {children}
            </div>
            {error || hint ? (
                <p
                    id={`${id}-note`}
                    role={error ? 'alert' : undefined}
                    className={cn('m-0 mt-1.5 text-[13px] leading-snug', error ? 'animate-fade-in text-os-danger-soft' : 'text-os-muted')}
                >
                    {error ?? hint}
                </p>
            ) : null}
        </div>
    );
}

function describe({ id, error, hint }: FieldInfo) {
    return { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined };
}

type TextFieldProps = FieldInfo & { size?: 'md' | 'lg' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size'>;

export function TextField({ id, label, error, hint, labelAction, size = 'md', className, ...rest }: TextFieldProps) {
    const info = { id, label, error, hint, labelAction };
    return (
        <Field {...info}>
            <input {...rest} {...describe(info)} className={cn(size === 'lg' ? authFieldClass : fieldClass, className)} />
        </Field>
    );
}

export function PasswordField({ id, label, error, hint, labelAction, size = 'md', className, ...rest }: TextFieldProps) {
    const text = useText().ui;
    const [show, setShow] = useState(false);
    const info = { id, label, error, hint, labelAction };
    return (
        <Field {...info}>
            <div className="relative">
                <input
                    autoCapitalize="none"
                    spellCheck={false}
                    {...rest}
                    {...describe(info)}
                    type={show ? 'text' : 'password'}
                    className={cn(size === 'lg' ? authFieldClass : fieldClass, 'pr-16', className)}
                />
                <button
                    type="button"
                    onClick={() => setShow((value) => !value)}
                    aria-pressed={show}
                    aria-label={show ? text.hidePassword : text.showPassword}
                    className={cn(inlineLinkClass, 'absolute inset-y-0 right-0 px-3.5')}
                >
                    {show ? text.hide : text.show}
                </button>
            </div>
        </Field>
    );
}

export function SelectField({
    id,
    label,
    error,
    hint,
    labelAction,
    className,
    children,
    ...rest
}: FieldInfo & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>) {
    const info = { id, label, error, hint, labelAction };
    return (
        <Field {...info}>
            <select {...rest} {...describe(info)} className={cn(fieldClass, className)}>
                {children}
            </select>
        </Field>
    );
}

export function TextareaField({
    id,
    label,
    error,
    hint,
    labelAction,
    className,
    rows = 4,
    ...rest
}: FieldInfo & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>) {
    const info = { id, label, error, hint, labelAction };
    return (
        <Field {...info}>
            <textarea rows={rows} {...rest} {...describe(info)} className={cn(textareaClass, className)} />
        </Field>
    );
}

export function CheckboxField({
    checked,
    onChange,
    label,
    hint,
    disabled,
}: {
    checked: boolean;
    onChange: (value: boolean) => void;
    label: ReactNode;
    hint?: string;
    disabled?: boolean;
}) {
    return (
        <label className="flex cursor-pointer items-start gap-3 py-2 has-disabled:cursor-not-allowed has-disabled:opacity-60">
            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
                className="mt-0.5 size-[18px] shrink-0 accent-os-brand"
            />
            <span className="font-sans text-[14px] tracking-normal text-os-text normal-case">
                {label}
                {hint ? <span className="block text-[13px] text-os-muted">{hint}</span> : null}
            </span>
        </label>
    );
}

/** Choosing one of a few options */
export function ChoiceGroup<T extends string>({
    legend,
    name,
    options,
    value,
    onChange,
    className = 'grid-cols-2',
}: {
    legend: string;
    name: string;
    options: readonly (readonly [T, string])[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
}) {
    return (
        <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={fieldLabelClass}>{legend}</legend>
            <div className={cn('grid gap-2', className)}>
                {options.map(([key, label]) => (
                    <label
                        key={key}
                        className="flex min-h-11 cursor-pointer items-center justify-center border border-os-border-strong px-2 text-center text-os-text transition hover:border-os-border-stronger has-checked:border-os-brand has-checked:bg-os-brand-soft-bg has-focus-visible:ring-2 has-focus-visible:ring-os-brand"
                    >
                        <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
                        {label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/** Choosing many from a list, and typing what is not in it */
export function TagField({
    id,
    label,
    options,
    suggestions,
    labelOf = (item) => item,
    value,
    onChange,
    error,
}: {
    id: string;
    label: string;
    options: readonly string[];
    /** More names, shown while typing */
    suggestions?: readonly string[];
    /** The text to show for an item, for example in Bangla */
    labelOf?: (item: string) => string;
    value: string[];
    onChange: (value: string[]) => void;
    error?: string;
}) {
    const labels = useText().ui;
    const [text, setText] = useState('');
    const all = [...options, ...value.filter((item) => !options.includes(item))];

    function add() {
        const name = text.trim();
        if (!name) return;
        const isSame = (item: string) => [item, labelOf(item)].some((other) => other.toLowerCase() === name.toLowerCase());
        const known = [...all, ...(suggestions ?? [])].find(isSame) ?? name;
        if (!value.includes(known)) onChange([...value, known]);
        setText('');
    }

    return (
        <Field id={id} label={label} error={error}>
            <div className="mb-2 flex flex-wrap gap-2">
                {all.map((item) => (
                    <button
                        key={item}
                        type="button"
                        aria-pressed={value.includes(item)}
                        onClick={() => onChange(value.includes(item) ? value.filter((other) => other !== item) : [...value, item])}
                        className="min-h-9 border border-os-border-strong px-3 text-os-muted transition hover:border-os-border-stronger hover:text-os-text aria-pressed:border-os-brand aria-pressed:bg-os-brand-soft-bg aria-pressed:text-os-text pointer-coarse:min-h-11"
                    >
                        {labelOf(item)}
                    </button>
                ))}
            </div>
            <div className="flex gap-2">
                <input
                    id={id}
                    value={text}
                    maxLength={100}
                    list={suggestions && `${id}-list`}
                    placeholder={labels.addAnother}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter') return;
                        event.preventDefault();
                        add();
                    }}
                    className={fieldClass}
                />
                {suggestions ? (
                    <datalist id={`${id}-list`}>
                        {suggestions.map((item) => (
                            <option key={item} value={item} />
                        ))}
                    </datalist>
                ) : null}
                <Button variant="secondary" disabled={!text.trim()} onClick={add}>
                    {labels.add}
                </Button>
            </div>
        </Field>
    );
}

/** On or off, works at once */
export function Switch({
    checked,
    onChange,
    label,
    hint,
    disabled,
    name = label,
}: {
    checked: boolean;
    onChange: (value: boolean) => void;
    label: string;
    /** A name for screen readers, when the text is somewhere else */
    name?: string;
    hint?: string;
    disabled?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
                <p className="m-0 text-[15px] text-os-text">{label}</p>
                {hint ? <p className="m-0 text-[13px] text-os-muted">{hint}</p> : null}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={name}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className="group relative h-6 w-11 shrink-0 rounded-full border border-os-border-stronger bg-os-elevated transition disabled:cursor-not-allowed disabled:opacity-50 aria-checked:border-os-brand aria-checked:bg-os-brand"
            >
                <span className="absolute top-1/2 left-[3px] size-4 -translate-y-1/2 rounded-full bg-os-muted transition-transform duration-200 group-aria-checked:translate-x-5 group-aria-checked:bg-os-paper-ink" />
            </button>
        </div>
    );
}

export const OTP_LENGTH = 4;

/** Four boxes: typing goes to the next one, and a whole code can be pasted */
export function OtpInput({
    value,
    onChange,
    error,
    label,
    autoFocus,
}: {
    value: string;
    onChange: (code: string) => void;
    error?: string;
    label?: string;
    autoFocus?: boolean;
}) {
    const text = useText().ui;
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    const digits = Array.from({ length: OTP_LENGTH }, (_, i) => (value[i] ?? ' ').trim());

    function focus(index: number) {
        const input = inputs.current[Math.max(0, Math.min(index, OTP_LENGTH - 1))];
        input?.focus();
        input?.select();
    }

    // After a wrong code the user can type again at once
    useEffect(() => {
        if (error) inputs.current[0]?.focus();
    }, [error]);

    // An empty box is kept as a space, so the others do not move when one is cleared
    function write(next: string[]) {
        onChange(next.map((digit) => digit || ' ').join('').trimEnd());
    }

    function fill(code: string) {
        if (!code) return;
        onChange(code.slice(0, OTP_LENGTH));
        focus(code.length);
    }

    function type(index: number, input: string) {
        const typed = input.replace(/\D/g, '');
        // Autofill on a phone puts the whole code in one box
        if (typed.length > 2) return fill(typed);
        const next = [...digits];
        next[index] = typed.slice(-1);
        write(next);
        if (typed) focus(index + 1);
    }

    function onKeyDown(index: number, event: KeyboardEvent) {
        if (event.key === 'Backspace' && !digits[index]) focus(index - 1);
        if (event.key === 'ArrowLeft') focus(index - 1);
        if (event.key === 'ArrowRight') focus(index + 1);
    }

    return (
        <div>
            <p id="otp-label" className={cn(fieldLabelClass, 'm-0 mb-2.5')}>
                {label ?? text.verificationCode}
            </p>
            <div role="group" aria-labelledby="otp-label" className={cn('flex max-w-[17rem] gap-2.5', error && 'animate-shake')}>
                {digits.map((digit, index) => (
                    <input
                        key={index}
                        ref={(element) => {
                            inputs.current[index] = element;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        autoFocus={autoFocus && index === 0}
                        value={digit}
                        aria-label={text.digit(index + 1)}
                        aria-invalid={error ? true : undefined}
                        onChange={(event) => type(index, event.target.value)}
                        onKeyDown={(event) => onKeyDown(index, event)}
                        onFocus={(event) => event.target.select()}
                        onPaste={(event) => {
                            event.preventDefault();
                            fill(event.clipboardData.getData('text').replace(/\D/g, ''));
                        }}
                        className="aspect-square w-full min-w-0 rounded-none border border-os-border-strong bg-os-input text-center font-mono text-[clamp(1.125rem,1vw+0.9rem,1.5rem)] font-medium text-os-text transition outline-none focus:border-os-brand focus:ring-2 focus:ring-os-brand/20 aria-[invalid=true]:border-os-danger-soft"
                    />
                ))}
            </div>
            {error ? (
                <p role="alert" className="m-0 mt-1.5 text-[13px] text-os-danger-soft">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

/** Sticks to the bottom of a form and opens when something was changed */
export function SaveBar({ dirty, saving, onDiscard }: { dirty: boolean; saving: boolean; onDiscard: () => void }) {
    const text = useText().ui;
    return (
        <div className="sticky bottom-0 z-10">
            <Collapse open={dirty}>
                <div className="flex flex-wrap items-center justify-between gap-3 border border-os-border bg-os-card/95 px-4 py-3 backdrop-blur sm:px-6">
                    <p className="m-0 hidden text-[13px] text-os-muted sm:block">{text.unsavedChanges}</p>
                    <div className="flex w-full gap-2.5 sm:w-auto">
                        <Button variant="secondary" disabled={saving} onClick={onDiscard} className="flex-1 sm:flex-none">
                            {text.discard}
                        </Button>
                        <Button type="submit" loading={saving} loadingLabel={text.saving} className="flex-1 sm:flex-none">
                            {text.saveChanges}
                        </Button>
                    </div>
                </div>
            </Collapse>
        </div>
    );
}
