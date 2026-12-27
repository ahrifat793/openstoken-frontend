import { forward } from '@/lib/server/forward';

export function PUT(request: Request) {
    return forward(request, '/menus/order');
}
