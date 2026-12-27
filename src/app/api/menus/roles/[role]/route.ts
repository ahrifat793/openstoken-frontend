import { forward } from '@/lib/server/forward';

export async function PUT(request: Request, { params }: { params: Promise<{ role: string }> }) {
    const { role } = await params;
    return forward(request, `/role-menus/${role === 'admin' ? 'admin' : 'student'}`);
}
