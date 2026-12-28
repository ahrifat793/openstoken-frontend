import { BackendError, callBackend, toBackendError } from '@/lib/server/backend';
import { answer, type WithId } from '@/lib/server/forward';
import { authorization } from '@/lib/server/session';

/** The PDF of a resume. FastAPI only gives it to its owner. */
export function GET(_request: Request, { params }: WithId) {
    return answer(async () => {
        const { id } = await params;
        if (!/^\d+$/.test(id)) throw new BackendError(404, 'This resume does not exist.');
        const response = await callBackend(`/api/v1/resumes/${id}/download`, { headers: await authorization() });
        if (!response.ok) throw await toBackendError(response);
        return new Response(response.body, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': response.headers.get('content-disposition') ?? 'attachment',
                'Cache-Control': 'no-store',
                'X-Content-Type-Options': 'nosniff',
            },
        });
    });
}
