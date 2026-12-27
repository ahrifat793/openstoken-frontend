'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Avatar, Button } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { ApiError, toApiError } from '@/lib/api';
import { changePhoto } from '../mutations';

// The same limits as in FastAPI, which also looks inside the file
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

/** The photo is saved as soon as it is chosen */
export function PhotoField({ name, photo }: { name: string; photo: string | null }) {
    const router = useRouter();
    const text = useText().settings.profile;
    const serverText = useServerText();
    const input = useRef<HTMLInputElement>(null);
    const [shown, setShown] = useState(photo);
    const [error, setError] = useState<string>();
    const [busy, setBusy] = useState(false);

    async function choose(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        // So that the same file can be chosen again
        event.target.value = '';
        if (!file) return;
        setError(undefined);
        setBusy(true);
        try {
            if (!TYPES.includes(file.type)) throw new ApiError(415, 'Use a JPG, PNG or WebP file.');
            if (file.size > MAX_BYTES) throw new ApiError(413, 'The file is too big. The limit is 5 MB.');
            setShown((await changePhoto(file)).photo_url);
            toast.success(text.photoSaved);
            router.refresh();
        } catch (failure) {
            setError(serverText(toApiError(failure).message));
        }
        setBusy(false);
    }

    return (
        <div className="flex items-center gap-4">
            <Avatar name={name} src={shown ?? undefined} className="size-16 text-xl" />
            <div className="min-w-0">
                <p className="m-0 truncate font-display text-lg font-semibold tracking-tight text-os-text">{name}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Button variant="secondary" size="sm" loading={busy} loadingLabel={text.photoSaving} onClick={() => input.current?.click()}>
                        {text.changePhoto}
                    </Button>
                    <span role={error ? 'alert' : undefined} className={error ? 'text-[13px] text-os-danger-soft' : 'text-[13px] text-os-muted'}>
                        {error ?? text.photoHint}
                    </span>
                </div>
                <input ref={input} id="photo" type="file" accept={TYPES.join(',')} aria-label={text.changePhoto} onChange={choose} className="hidden" />
            </div>
        </div>
    );
}
