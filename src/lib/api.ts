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

    /** The message for one field of a form */
    of(field: string) {
        return this.errors.find((error) => error.field === field)?.message;
    }
}

/** Everything that can be thrown, as an ApiError */
export function toApiError(failure: unknown) {
    return failure instanceof ApiError ? failure : new ApiError(500, 'Something went wrong. Please try again.');
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const isForm = body instanceof FormData;
    let response: Response;
    try {
        response = await fetch(path, {
            method,
            // For a file the browser sets the type itself
            headers: body === undefined || isForm ? undefined : { 'Content-Type': 'application/json' },
            body: body === undefined || isForm ? body : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(0, 'Could not connect. Check your internet and try again.');
    }
    const data = await response.json().catch(() => null);
    if (response.ok) return data as T;
    // The session has ended. On the sign in pages a 401 means a wrong password.
    if (response.status === 401 && !path.startsWith('/api/auth/')) window.location.assign('/login');
    throw new ApiError(response.status, data?.message ?? 'Something went wrong. Please try again.', data?.errors);
}

export const api = {
    post: <T>(path: string, body?: unknown) => call<T>('POST', path, body),
    put: <T>(path: string, body: unknown) => call<T>('PUT', path, body),
    patch: <T>(path: string, body: unknown) => call<T>('PATCH', path, body),
    delete: <T>(path: string) => call<T>('DELETE', path),
};
