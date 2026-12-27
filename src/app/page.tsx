import { Features } from '@/features/home/components/Features';
import { Hero } from '@/features/home/components/Hero';
import { HomeFooter, HomeHeader } from '@/features/home/components/HomeFrame';

export default function HomePage() {
    return (
        <div id="home" className="min-h-screen bg-os-bg text-os-text">
            <HomeHeader />
            <main className="animate-page-in">
                <Hero />
                <Features />
            </main>
            <HomeFooter />
        </div>
    );
}
