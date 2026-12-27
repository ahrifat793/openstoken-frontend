import type { ComponentProps, ReactNode } from 'react';
import { Spinner } from './Feedback';
import { buttonClass, type ButtonSize, type ButtonVariant } from './styles';

type ButtonProps = ComponentProps<'button'> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Work is going on: a spinner, a moving line, and the button is off */
    loading?: boolean;
    loadingLabel?: ReactNode;
};

/** To make a link look like a button: <Link className={buttonClass('primary')}> */
export function Button({ variant, size, loading = false, loadingLabel, type = 'button', disabled, className, children, ...rest }: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={buttonClass(variant, size, className)}
            {...rest}
        >
            {loading ? <Spinner /> : null}
            {loading ? (loadingLabel ?? children) : children}
            {loading ? (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-current/15">
                    <span className="block h-full w-1/3 animate-progress bg-current/70" />
                </span>
            ) : null}
        </button>
    );
}
