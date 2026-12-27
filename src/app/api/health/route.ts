import { callBackend } from '@/lib/server/backend';

export const dynamic = 'force-dynamic';

/** Check that this app is running and can reach FastAPI. */
export async function GET() {
    const isOk = await callBackend('/health').then(
        (response) => response.ok,
        () => false,
    );
    return Response.json({ message: isOk ? 'ok' : 'The service is not available.' }, { status: isOk ? 200 : 503 });
}
