import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { authorization } from './session';

/** The only file that talks to FastAPI. The browser must never learn its address. */

const TIMEOUT_MS = 60_000;
const UNKNOWN_PROBLEM = 'Something went wrong. Please try again.';

export type FieldError = { field: string; message: string };

/** The message is written for the user. It never holds an address or a technical reason. */
export class BackendError extends Error {
    constructor(
        readonly status: number,
        message: string,
        readonly errors: FieldError[] = [],
    ) {
        super(message);
        this.name = 'BackendError';
    }
}

/** Send a request to FastAPI. The real reason of a lost connection only goes to the server log. */
export async function callBackend(path: string, init: RequestInit = {}): Promise<Response> {
    const address = process.env.BACKEND_API_URL;
    if (!address) throw new Error('BACKEND_API_URL is not set');
    try {
        return await fetch(new URL(path, address), {
            signal: AbortSignal.timeout(TIMEOUT_MS),
            ...init,
            // Personal data is never kept, or one user could see the data of another
            cache: 'no-store',
            // The address in a redirect must not reach the browser
            redirect: 'error',
        });
    } catch (error) {
        console.error(`FastAPI ${init.method ?? 'GET'} ${path}:`, error);
        throw new BackendError(503, UNKNOWN_PROBLEM);
    }
}

/** Get data for a server component: backendGet<Overview>('/academic/overview') */
export async function backendGet<T>(path: string): Promise<T> {
    const response = await callBackend(`/api/v1${path}`, { headers: await authorization() });
    // The account was closed or its password changed. proxy.ts removes the old cookies there.
    if (response.status === 401) redirect('/login');
    if (!response.ok) throw await toBackendError(response);
    return (await readJson(response)) as T;
}

/** For a page about one row, with its id in the address: without the row it is "Page not found" */
export async function backendFind<T>(path: string): Promise<T> {
    try {
        return await backendGet<T>(path);
    } catch (error) {
        if (error instanceof BackendError && error.status === 404) notFound();
        throw error;
    }
}

/** Read the JSON. Photo links are changed to our own address on the way. */
export async function readJson(response: Response): Promise<unknown> {
    return JSON.parse(await response.text(), (key, value) =>
        key === 'photo_url' && typeof value === 'string' ? `/api/photos/${value.split('/').at(-1)}` : value,
    );
}

export async function toBackendError(response: Response): Promise<BackendError> {
    const body = (await readJson(response).catch(() => null)) as { message?: string; errors?: FieldError[] } | null;
    return new BackendError(response.status, body?.message ?? UNKNOWN_PROBLEM, body?.errors);
}
