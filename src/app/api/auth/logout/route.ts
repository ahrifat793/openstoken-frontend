import { answer, checkOrigin } from '@/lib/server/forward';
import { callBackend } from '@/lib/server/backend';
import { authorization, endSession, readRefreshToken } from '@/lib/server/session';

/** The cookies are removed even when FastAPI can't be reached, the user asked to be signed out */
export function POST(request: Request) {
    return answer(async () => {
        checkOrigin(request);
        const refreshToken = await readRefreshToken();
        try {
            await callBackend('/api/v1/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(await authorization()) },
                body: JSON.stringify({ refresh_token: refreshToken ?? '' }),
            });
        } finally {
            await endSession();
        }
        return Response.json({ message: 'Signed out.' });
    });
}
