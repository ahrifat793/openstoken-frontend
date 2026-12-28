import 'server-only';
import { BackendError, callBackend, readJson, toBackendError } from './backend';
import { authorization } from './session';

/** Used by the routes in app/api: they take a request from the browser and send it to FastAPI. */

/** Send the request on and give the answer back: forward(request, '/auth/register') */
export function forward(request: Request, path: string) {
    return answer(async () => {
        const response = await send(request, path);
        return Response.json(await readData(response), { status: response.status });
    });
}

// The longest a whole answer of the AI may take
const STREAM_TIMEOUT_MS = 180_000;

/** Give the answer on piece by piece, as FastAPI writes it. When the user leaves, FastAPI stops too. */
export function forwardStream(request: Request, path: string) {
    return answer(async () => {
        const response = await send(request, path, AbortSignal.any([request.signal, AbortSignal.timeout(STREAM_TIMEOUT_MS)]));
        if (!response.ok) throw await toBackendError(response);
        return new Response(response.body, {
            headers: {
                'Content-Type': 'text/event-stream; charset=utf-8',
                // Without no-transform Next.js packs the answer and holds the pieces back, and nginx without the other one
                'Cache-Control': 'no-store, no-transform',
                'X-Accel-Buffering': 'no',
            },
        });
    });
}

export type WithId = { params: Promise<{ id: string }> };

/** For an address with an id. Only a number goes on, so no other address of FastAPI can be opened with it. */
export async function forwardWithId(request: Request, params: WithId['params'], path: (id: string) => string, send = forward) {
    const { id } = await params;
    if (!/^\d+$/.test(id)) return Response.json({ message: 'Not found.', errors: [] }, { status: 404 });
    return send(request, path(id));
}

/** Only the body, its type and the token go to FastAPI, no other header of the browser */
export async function send(request: Request, path: string, signal?: AbortSignal) {
    checkOrigin(request);
    const type = request.headers.get('content-type');
    return callBackend(`/api/v1${path}`, {
        method: request.method,
        headers: { ...(type ? { 'Content-Type': type } : {}), ...(await authorization()) },
        body: request.body,
        // Needed by fetch to send a body on while it is still coming in
        duplex: 'half',
        ...(signal ? { signal } : {}),
    } as RequestInit);
}

export async function readData(response: Response) {
    if (!response.ok) throw await toBackendError(response);
    return readJson(response);
}

/** Turn a problem into an answer the browser may see */
export async function answer(work: () => Promise<Response>) {
    try {
        return await work();
    } catch (error) {
        const problem = error instanceof BackendError ? error : new BackendError(500, 'Something went wrong. Please try again.');
        if (problem !== error) console.error(error);
        return Response.json({ message: problem.message, errors: problem.errors }, { status: problem.status });
    }
}

/** Browsers always say which site a POST comes from. Other sites may not use our API. */
export function checkOrigin(request: Request) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
        throw new BackendError(403, 'This request is not allowed.');
    }
}
