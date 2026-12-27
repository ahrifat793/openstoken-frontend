import Image from 'next/image';

// The real home page comes in sprint 2
export default function HomePage() {
    return (
        <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-6 text-center">
            <Image src="/logo.png" alt="" width={96} height={96} priority />
            <h1 className="text-3xl font-semibold">OPEN STOKEN AI</h1>
        </main>
    );
}
