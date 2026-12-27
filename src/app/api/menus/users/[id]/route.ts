import { forwardWithId, type WithId } from '@/lib/server/forward';

export function PUT(request: Request, { params }: WithId) {
    return forwardWithId(request, params, (id) => `/users/${id}/menus`);
}
