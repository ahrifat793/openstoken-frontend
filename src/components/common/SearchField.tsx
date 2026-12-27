'use client';

import { useEffect, useRef, useState } from 'react';
import { fieldClass } from '@/components/ui';
import { cn } from '@/lib/utils';

const WAIT_MS = 300;

/** Searches when the typing stops. To empty it from outside, give it a new key and value. */
export function SearchField({
    label,
    value,
    onSearch,
    className,
}: {
    label: string;
    /** The text at the start */
    value: string;
    onSearch: (search: string) => void;
    className?: string;
}) {
    const [text, setText] = useState(value);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    return (
        <input
            type="search"
            aria-label={label}
            placeholder={label}
            maxLength={100}
            value={text}
            onChange={(event) => {
                const next = event.target.value;
                setText(next);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => onSearch(next.trim()), WAIT_MS);
            }}
            className={cn(fieldClass, className)}
        />
    );
}
