import { forwardWithId, type WithId } from '@/lib/server/forward';

export function POST(request: Request, { params }: WithId) {
    return forwardWithId(request, params, (id) => `/academic/semesters/${id}/courses`);
}
