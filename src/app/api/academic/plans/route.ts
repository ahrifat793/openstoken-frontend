import { forward } from '@/lib/server/forward';

export function POST(request: Request) {
    return forward(request, '/ai/improvement-plans');
}
