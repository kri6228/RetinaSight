import { useEffect } from 'react';
import Lenis from 'lenis';
import { BackgroundEffects } from '../components/landingpage/BackgroundEffects';
import { CursorBlob } from '../components/landingpage/CursorBlob';
import { Navbar } from '../components/landingpage/Navbar';
import { HeroSection } from '../components/landingpage/HeroSection';
import { OrbitStats } from '../components/landingpage/OrbitStats';
import { BentoGrid } from '../components/landingpage/BentoGrid';
import { Timeline } from '../components/landingpage/Timeline';
import { TechMarquee } from '../components/landingpage/TechMarquee';
import { Comparison } from '../components/landingpage/Comparison';
import { Testimonials } from '../components/landingpage/Testimonials';
import { FaqPalette } from '../components/landingpage/FaqPalette';
import { CTASection } from '../components/landingpage/CTASection';
import { Footer } from '../components/landingpage/Footer';

export function LandingPage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen selection:bg-brand-blue/30 selection:text-white overflow-x-hidden">
      <BackgroundEffects />
      <CursorBlob />
      <Navbar />

      <main className="relative z-10">
        <HeroSection />
        <OrbitStats />
        <BentoGrid />
        <Timeline />
        <TechMarquee />
        <Comparison />
        <Testimonials />
        <FaqPalette />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
