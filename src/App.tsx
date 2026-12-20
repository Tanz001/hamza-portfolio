/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import content from './data/content.json';
import { useLenis } from './hooks/useLenis';
import { ScrollTrigger } from './lib/gsap';
import { Navbar } from './components/ui/Navbar';
import { ConversionOverlay } from './components/ui/ConversionOverlay';
import { Modal } from './components/ui/Modal';
import { HeroSection } from './components/sections/HeroSection';
import { TrustStrip } from './components/sections/TrustStrip';
import { ProblemSection } from './components/sections/ProblemSection';
import { MethodSection } from './components/sections/MethodSection';
import { CoursesSection } from './components/sections/CoursesSection';
import { StudyVaultSection } from './components/sections/StudyVaultSection';
import { JourneySection } from './components/sections/JourneySection';
import { LmsPreviewSection } from './components/sections/LmsPreviewSection';
import { AboutSection } from './components/sections/AboutSection';
import { ReviewsSection } from './components/sections/ReviewsSection';
import { PricingSection } from './components/sections/PricingSection';
import { BookingSection } from './components/sections/BookingSection';
import { FaqFooterSection } from './components/sections/FaqFooterSection';

export default function App() {
  const { scrollTo } = useLenis();
  const [selectedPlan, setSelectedPlan] = useState('');
  const [lmsModalMode, setLmsModalMode] = useState<'login' | 'signup' | null>(null);

  // Hydrate pre-selected plan from URL query param if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    if (plan) {
      setSelectedPlan(plan);
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectPlan = (planName: string) => {
    setSelectedPlan(planName);
    const url = new URL(window.location.href);
    url.searchParams.set('plan', planName);
    window.history.replaceState({}, '', url.toString());
    scrollTo('#booking', -40);
  };

  const handleClearPlan = () => {
    setSelectedPlan('');
    const url = new URL(window.location.href);
    url.searchParams.delete('plan');
    window.history.replaceState({}, '', url.toString());
  };

  const handleBookClick = () => scrollTo('#booking', -40);
  const handleSeeVault = () => scrollTo('#vault', -60);

  const lmsUrl = (import.meta.env.VITE_LMS_URL as string | undefined) || content.brand.lmsUrl;

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      {/* Subtle 3% paper grain texture */}
      <div className="paper-grain" aria-hidden="true" />

      {/* Floating pill navigation */}
      <Navbar
        onNavigate={(href) => scrollTo(href, -40)}
        onOpenLms={() => setLmsModalMode('login')}
      />

      <main>
        <HeroSection onBookClick={handleBookClick} onSeeVault={handleSeeVault} />
        <TrustStrip />
        <ProblemSection onBookClick={handleBookClick} />
        <MethodSection />
        <CoursesSection onSelectPlan={handleSelectPlan} />
        <StudyVaultSection onBookClick={handleBookClick} />
        <JourneySection />
        <LmsPreviewSection
          onOpenLogin={() => setLmsModalMode('login')}
          onCreateAccount={() => setLmsModalMode('signup')}
        />
        <AboutSection onBookClick={handleBookClick} />
        <ReviewsSection />
        <PricingSection onSelectPlan={handleSelectPlan} onBookClick={handleBookClick} />
        <BookingSection selectedPlan={selectedPlan} onClearPlan={handleClearPlan} />
      </main>

      <FaqFooterSection
        onBookClick={handleBookClick}
        onOpenLms={() => setLmsModalMode('login')}
      />

      <ConversionOverlay onBookClick={handleBookClick} />

      {/* Student LMS Placeholder Portal Modal */}
      <Modal
        isOpen={Boolean(lmsModalMode)}
        onClose={() => setLmsModalMode(null)}
        title={lmsModalMode === 'signup' ? 'Create Student LMS Account' : 'Student LMS Login'}
      >
        <div className="space-y-4">
          <div className="rounded-[16px] bg-paper border border-line p-5 space-y-2">
            <span className="mono-label text-[11px] text-coral">
              Placeholder Portal URL
            </span>
            <p className="text-[15px] text-ink-soft">
              Update <code className="font-mono text-xs">lmsUrl</code> in{' '}
              <code className="font-mono text-xs">/src/data/content.json</code> (or set{' '}
              <code className="font-mono text-xs">VITE_LMS_URL</code>) with your live LMS login link:
            </p>
            <p className="font-mono text-[13px] text-ink break-all pt-1">{lmsUrl}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setLmsModalMode(null);
                handleBookClick();
              }}
              className="btn-primary cursor-pointer"
            >
              <span>Book Free Diagnostic to Enroll</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
            <a
              href={lmsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-cobalt hover:underline"
            >
              <span>Preview URL</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
}
