import { forwardWithId, type WithId } from '@/lib/server/forward';

export function PATCH(request: Request, { params }: WithId) {
    return forwardWithId(request, params, (id) => `/academic/semesters/${id}`);
}

export function DELETE(request: Request, { params }: WithId) {
    return forwardWithId(request, params, (id) => `/academic/semesters/${id}`);
}
