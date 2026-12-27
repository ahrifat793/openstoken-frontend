/** The main classes of the design system. Use these, do not style a new button or input by hand. */
import { cn } from '@/lib/utils';

/* ---------- Buttons ---------- */
const buttonBase =
    'relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-none font-mono text-[12px] font-normal uppercase tracking-[0.06em] whitespace-nowrap transition outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-progress aria-busy:opacity-100';

const buttonVariants = {
    primary:
        'bg-os-brand text-os-paper-ink hover:bg-os-brand-hover focus-visible:ring-os-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-os-bg',
    secondary: 'border border-os-text/20 text-os-text hover:border-os-text/40 focus-visible:ring-os-brand',
    ghost: 'border border-transparent text-os-text hover:border-os-text/40 focus-visible:ring-os-brand',
    danger: 'bg-os-danger text-os-paper-ink hover:bg-os-danger-hover focus-visible:ring-os-danger-soft',
};

const buttonSizes = {
    /** Page headers and small dialogs */
    sm: 'h-10 px-4',
    /** The normal size */
    md: 'h-11 px-5',
    /** Full width, for sign in and registration */
    lg: 'h-11 w-full px-5 sm:h-12',
};

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
    return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

export const iconButtonClass =
    'flex size-9 shrink-0 items-center justify-center rounded-none border border-os-text/20 text-os-muted transition hover:border-os-text/40 hover:text-os-text disabled:opacity-60 pointer-coarse:size-11';

/** A link inside text, with an orange underline */
export const inlineLinkClass =
    'rounded-none py-2 font-mono text-[12px] uppercase tracking-[0.06em] text-os-text underline decoration-os-brand decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-os-brand focus-visible:ring-offset-2 focus-visible:ring-offset-os-bg disabled:opacity-60';

/* ---------- Inputs ---------- */
export const fieldClass =
    'h-11 w-full min-w-0 rounded-none border border-os-border-strong bg-os-input px-3.5 text-base text-os-text outline-none transition placeholder:text-os-muted-3 focus:border-os-brand aria-[invalid=true]:border-os-danger-soft disabled:opacity-60';

/** The bigger inputs of sign in and registration */
export const authFieldClass = cn(fieldClass, 'focus:ring-2 focus:ring-os-brand/20 sm:h-12');

export const textareaClass =
    'w-full resize-y rounded-none border border-os-border-strong bg-os-input px-3.5 py-3 text-base leading-relaxed text-os-text outline-none transition placeholder:text-os-muted-3 focus:border-os-brand aria-[invalid=true]:border-os-danger-soft disabled:opacity-60';

export const fieldLabelClass = 'mb-1.5 block font-mono text-[12px] font-normal uppercase tracking-[0.06em] text-os-muted';

/* ---------- Cards and text ---------- */
export const cardClass = 'border border-os-border bg-os-card';

/** Small captions, table headers and names of numbers */
export const eyebrowClass = 'm-0 font-mono text-[11px] uppercase tracking-[0.06em] text-os-muted';
