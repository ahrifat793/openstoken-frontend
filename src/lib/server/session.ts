import 'server-only';
import { cookies } from 'next/headers';

/** The tokens live in httpOnly cookies, so no JavaScript in the browser can read them. */

export const ACCESS_COOKIE = 'openstoken-access';
export const REFRESH_COOKIE = 'openstoken-refresh';

// The same as refresh_token_days in FastAPI
const REFRESH_SECONDS = 60 * 60 * 24 * 7;

export const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
} as const;

export type Tokens = { access_token: string; refresh_token: string };

/** Without "remember me" both cookies are gone when the browser is closed */
export async function startSession(tokens: Tokens, remember: boolean) {
    const jar = await cookies();
    jar.set(ACCESS_COOKIE, tokens.access_token, cookieOptions);
    jar.set(REFRESH_COOKIE, tokens.refresh_token, { ...cookieOptions, maxAge: remember ? REFRESH_SECONDS : undefined });
}

export async function endSession() {
    const jar = await cookies();
    jar.delete(ACCESS_COOKIE);
    jar.delete(REFRESH_COOKIE);
}

export async function readRefreshToken() {
    return (await cookies()).get(REFRESH_COOKIE)?.value;
}

/** The header that tells FastAPI who is asking */
export async function authorization(): Promise<Record<string, string>> {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Only reads the time. Whether the token is real is checked by FastAPI. */
export function isExpired(token: string | undefined) {
    try {
        const { exp } = JSON.parse(Buffer.from(token!.split('.')[1]!, 'base64url').toString()) as { exp: number };
        // A little early, so it does not end on the way
        return !(exp * 1000 > Date.now() + 30_000);
    } catch {
        return true;
    }
}
