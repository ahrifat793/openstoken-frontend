import { answer, readData, send } from '@/lib/server/forward';
import { startSession, type Tokens } from '@/lib/server/session';

/** The tokens go into cookies. The browser only hears that it worked. */
export function POST(request: Request) {
    return answer(async () => {
        const tokens = (await readData(await send(request, '/auth/login'))) as Tokens;
        await startSession(tokens, new URL(request.url).searchParams.get('remember') === '1');
        return Response.json({ message: 'Signed in.' });
    });
}
