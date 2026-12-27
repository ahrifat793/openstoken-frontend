import { BackendError, callBackend, toBackendError } from '@/lib/server/backend';
import { answer } from '@/lib/server/forward';

/** A profile photo. FastAPI gives every file a new random name, so the browser can keep it. */
export function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
    return answer(async () => {
        const { name } = await params;
        // Only a file name, so no other address of FastAPI can be opened this way
        if (!/^[\w-]+\.(jpg|png|webp)$/.test(name)) throw new BackendError(404, 'This photo does not exist.');
        const response = await callBackend(`/uploads/photos/${name}`);
        if (!response.ok) throw await toBackendError(response);
        return new Response(response.body, {
            headers: {
                'Content-Type': response.headers.get('content-type') ?? 'application/octet-stream',
                'Cache-Control': 'private, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
            },
        });
    });
}
