import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { readText } from '@/lib/server/preferences';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).auth.signIn };
}

export default function LoginPage() {
    return <LoginForm />;
}
