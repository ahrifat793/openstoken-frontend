/** The only place in the browser that calls our Next.js API. FastAPI is never called from here. */

export type FieldError = { field: string; message: string };

export class ApiError extends Error {
    constructor(
        readonly status: number,
        message: string,
        readonly errors: FieldError[] = [],
    ) {
        super(message);
        this.name = 'ApiError';
    }

    /** The same request would get the same answer: not allowed, not found, not valid, or the limit of today */
    get canRetry() {
        return ![403, 404, 422, 429].includes(this.status);
    }

    /** The message for one field of a form */
    of(field: string) {
        return this.errors.find((error) => error.field === field)?.message;
    }
}

/** Everything that can be thrown, as an ApiError */
export function toApiError(failure: unknown) {
    return failure instanceof ApiError ? failure : new ApiError(500, 'Something went wrong. Please try again.');
}

async function request(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<Response> {
    const isForm = body instanceof FormData;
    let response: Response;
    try {
        response = await fetch(path, {
            method,
            signal,
            // For a file the browser sets the type itself
            headers: body === undefined || isForm ? undefined : { 'Content-Type': 'application/json' },
            body: body === undefined || isForm ? body : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(0, 'Could not connect. Check your internet and try again.');
    }
    if (response.ok) return response;
    const data = await response.json().catch(() => null);
    // The session has ended. On the sign in pages a 401 means a wrong password.
    if (response.status === 401 && !path.startsWith('/api/auth/')) window.location.assign('/login');
    throw new ApiError(response.status, data?.message ?? 'Something went wrong. Please try again.', data?.errors);
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await request(method, path, body);
    return (await response.json().catch(() => null)) as T;
}

export const api = {
    get: <T>(path: string) => call<T>('GET', path),
    post: <T>(path: string, body?: unknown) => call<T>('POST', path, body),
    put: <T>(path: string, body: unknown) => call<T>('PUT', path, body),
    patch: <T>(path: string, body: unknown) => call<T>('PATCH', path, body),
    delete: <T>(path: string) => call<T>('DELETE', path),
    /** Send something and get the answer as server-sent events, while it is still being written */
    stream: async (path: string, body: unknown, onEvent: (name: string, data: unknown) => void, signal?: AbortSignal) => {
        const response = await request('POST', path, body, signal);
        const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
        let rest = '';
        for (;;) {
            const { done, value } = await reader.read().catch(() => {
                throw new ApiError(0, 'The connection was lost before the answer was finished.');
            });
            if (done) return;
            const events = (rest + value).split('\n\n');
            // The last one is not complete yet
            rest = events.pop()!;
            for (const event of events) {
                const [, name, data] = /^event: (.*)\ndata: (.*)$/.exec(event) ?? [];
                if (name && data) onEvent(name, JSON.parse(data));
            }
        }
    },
    /** Get a file and save it on the device of the user */
    download: async (path: string, fileName: string) => {
        const response = await request('GET', path);
        const address = URL.createObjectURL(await response.blob());
        const link = Object.assign(document.createElement('a'), { href: address, download: fileName });
        link.click();
        // Some browsers start to read it a moment later
        setTimeout(() => URL.revokeObjectURL(address), 60_000);
    },
};
