import { forward } from '@/lib/server/forward';

export function POST(request: Request) {
    return forward(request, '/auth/forgot-password');
}
