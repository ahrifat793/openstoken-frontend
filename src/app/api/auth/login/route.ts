import type { Settings } from '@/lib/types';
import { callBackend } from '@/lib/server/backend';
import { answer, readData, send } from '@/lib/server/forward';
import { readLang, readTheme, writePreferences } from '@/lib/server/preferences';
import { startSession, type Tokens } from '@/lib/server/session';

/** The tokens go into cookies. The browser only hears that it worked. */
export function POST(request: Request) {
    return answer(async () => {
        const tokens = (await readData(await send(request, '/auth/login'))) as Tokens;
        await startSession(tokens, new URL(request.url).searchParams.get('remember') === '1');
        // The sign in worked, so a problem here must not stop it
        await matchPreferences(tokens.access_token).catch((error) => console.error('Preferences after sign in:', error));
        return Response.json({ message: 'Signed in.' });
    });
}

/** The theme and language of the account are used in this browser. The first time it is the other way round. */
async function matchPreferences(token: string) {
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const settings = (await readData(await callBackend('/api/v1/me/settings', { headers }))) as Settings & { is_saved: boolean };
    if (settings.is_saved) return writePreferences(settings.dark_mode ? 'dark' : 'light', settings.language);
    const [theme, language] = await Promise.all([readTheme(), readLang()]);
    await readData(
        await callBackend('/api/v1/me/settings', { method: 'PATCH', headers, body: JSON.stringify({ dark_mode: theme === 'dark', language }) }),
    );
}
