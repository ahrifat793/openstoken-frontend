import { forwardStream, forwardWithId, type WithId } from '@/lib/server/forward';

/** The answer arrives as server-sent events */
export function POST(request: Request, { params }: WithId) {
    return forwardWithId(request, params, (id) => `/ai/chats/${id}/messages`, forwardStream);
}
