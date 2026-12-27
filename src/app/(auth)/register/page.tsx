import type { Metadata } from 'next';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { readText } from '@/lib/server/preferences';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).auth.register.title };
}

export default function RegisterPage() {
    return <RegisterForm />;
}
