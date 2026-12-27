import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';
import { readText } from '@/lib/server/preferences';

export async function generateMetadata(): Promise<Metadata> {
    return { title: (await readText()).auth.forgot.title };
}

export default function ForgotPasswordPage() {
    return <ForgotPasswordForm />;
}
