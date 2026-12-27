import { cn } from '@/lib/utils';

/** The logo is a mask, so bg-* sets its colour and it is clear in both themes */
export function BrandMark({ className }: { className?: string }) {
    return <span aria-hidden className={cn('block bg-os-text [mask:url(/logo.png)_center/contain_no-repeat]', className)} />;
}

export function Brand({ className }: { className?: string }) {
    return (
        <span className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="size-9 shrink-0" />
            <span lang="en" className={cn('truncate font-display text-[15px] font-semibold tracking-[-0.03em] text-os-text', className)}>
                OPEN STOKEN AI
            </span>
        </span>
    );
}
