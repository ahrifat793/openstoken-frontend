import { answer, readData, send } from '@/lib/server/forward';
import { startSession, type Tokens } from '@/lib/server/session';

/** All devices are signed out. The new tokens go into the cookies, so this one stays signed in. */
export function PUT(request: Request) {
    return answer(async () => {
        await startSession((await readData(await send(request, '/me/password'))) as Tokens);
        return Response.json({ message: 'Password changed.' });
    });
}
