import { BackendError, callBackend, readJson, toBackendError } from '@/lib/server/backend';
import { answer, type WithId } from '@/lib/server/forward';
import { authorization } from '@/lib/server/session';

/** How far a work of the AI is. The browser asks every few seconds, see hooks/useAiJob.ts. */
export function GET(_request: Request, { params }: WithId) {
    return answer(async () => {
        const { id } = await params;
        if (!/^[\w-]+$/.test(id)) throw new BackendError(404, 'This job does not exist.');
        const response = await callBackend(`/api/v1/ai/jobs/${id}`, { headers: await authorization() });
        if (!response.ok) throw await toBackendError(response);
        return Response.json(await readJson(response), { headers: { 'Cache-Control': 'no-store' } });
    });
}
