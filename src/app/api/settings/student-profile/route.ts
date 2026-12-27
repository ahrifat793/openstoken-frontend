import { forward } from '@/lib/server/forward';

export function PUT(request: Request) {
    return forward(request, '/me/student-profile');
}
