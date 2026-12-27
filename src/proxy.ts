import { NextResponse, type NextRequest } from 'next/server';
import { callBackend, readJson } from '@/lib/server/backend';
import { ACCESS_COOKIE, cookieOptions, isExpired, REFRESH_COOKIE } from '@/lib/server/session';

/**
 * Runs before a page or an API route. It gets a new access token when the old one has ended,
 * because a server component can't change cookies. Who may see what is decided by FastAPI.
 */
export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isApp = pathname === '/app' || pathname.startsWith('/app/');
    const isSignInPage = pathname === '/login' || pathname === '/register';

    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    if (!refreshToken) return isApp ? goTo(request, '/login') : NextResponse.next();
    // The sign in pages always ask FastAPI, or a blocked user would go round in circles
    if (!isSignInPage && !isExpired(request.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next();

    const result = await refresh(refreshToken);
    if (result === 'unavailable') return NextResponse.next();
    if (result === 'ended') {
        request.cookies.delete(ACCESS_COOKIE);
        request.cookies.delete(REFRESH_COOKIE);
        const response = isApp ? goTo(request, '/login') : NextResponse.next({ request: { headers: request.headers } });
        response.cookies.delete(ACCESS_COOKIE);
        response.cookies.delete(REFRESH_COOKIE);
        return response;
    }

    // The page that is made now must already get the new token
    request.cookies.set(ACCESS_COOKIE, result.token);
    const response = isSignInPage ? goTo(request, '/app/dashboard') : NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(ACCESS_COOKIE, result.token, cookieOptions);
    return response;
}

export const config = {
    // Of the sign in API only logout needs a token
    matcher: ['/app/:path*', '/login', '/register', '/api/((?!auth/|health$).*)', '/api/auth/logout'],
};

async function refresh(refreshToken: string): Promise<{ token: string } | 'ended' | 'unavailable'> {
    try {
        const response = await callBackend('/api/v1/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (response.status === 401) return 'ended';
        if (!response.ok) return 'unavailable';
        return { token: ((await readJson(response)) as { access_token: string }).access_token };
    } catch {
        return 'unavailable';
    }
}

function goTo(request: NextRequest, path: string) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = '';
    return NextResponse.redirect(url);
}
