import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { ToastHost } from '@/components/ui';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { readLang, readText, readTheme } from '@/lib/server/preferences';
import { fontVariables } from '@/styles/fonts';
import '@/styles/globals.css';

export async function generateMetadata(): Promise<Metadata> {
    const { meta } = await readText();
    return {
        title: { default: `${meta.title} | OPEN STOKEN AI`, template: '%s | OPEN STOKEN AI' },
        description: meta.description,
        icons: '/favicon.png',
    };
}

export const viewport: Viewport = { themeColor: '#121110' };

export default async function RootLayout({ children }: { children: ReactNode }) {
    const [theme, lang] = await Promise.all([readTheme(), readLang()]);
    return (
        <html lang={lang} data-theme={theme} data-scroll-behavior="smooth" className={fontVariables}>
            <body>
                <LanguageProvider lang={lang}>
                    <ThemeProvider initialTheme={theme}>
                        {children}
                        <ToastHost />
                    </ThemeProvider>
                </LanguageProvider>
            </body>
        </html>
    );
}
