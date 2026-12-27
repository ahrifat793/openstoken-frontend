import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: { default: 'OPEN STOKEN AI', template: '%s | OPEN STOKEN AI' },
    description: 'AI services for the students of Southeast University',
    icons: '/favicon.png',
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
