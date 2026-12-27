import Link from 'next/link';

export default function NotFound() {
    return (
        <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-6 text-center">
            <h1 className="text-3xl font-semibold">Page not found</h1>
            <Link href="/" className="underline">
                Go to the home page
            </Link>
        </main>
    );
}
