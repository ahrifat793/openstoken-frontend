import { forward } from '@/lib/server/forward';

export function PATCH(request: Request) {
    return forward(request, '/me/settings');
}
