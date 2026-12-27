'use client';

/** Shown when a page fails. The reason stays in the server log. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
    return (
        <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-6 text-center">
            <h1 className="text-3xl font-semibold">Something went wrong</h1>
            <button type="button" onClick={retry} className="cursor-pointer underline">
                Try again
            </button>
        </main>
    );
}
