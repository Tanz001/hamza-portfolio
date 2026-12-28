/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { useLenis } from './hooks/useLenis';
import { usePathname } from './hooks/usePathname';
import { ScrollTrigger } from './lib/gsap';
import { Navbar } from './components/ui/Navbar';
import { ConversionOverlay } from './components/ui/ConversionOverlay';
import { HeroSection } from './components/sections/HeroSection';
import { TrustStrip } from './components/sections/TrustStrip';
import { AboutSection } from './components/sections/AboutSection';
import { MethodSection } from './components/sections/MethodSection';
import { SubjectsSection } from './components/sections/SubjectsSection';
import { CoursesSection } from './components/sections/CoursesSection';
import { StudyVaultSection } from './components/sections/StudyVaultSection';
import { JourneySection } from './components/sections/JourneySection';
import { PricingSection } from './components/sections/PricingSection';
import { SupportSection } from './components/sections/SupportSection';
import { LmsPreviewSection } from './components/sections/LmsPreviewSection';
import { ReviewsSection } from './components/sections/ReviewsSection';
import { BookingSection } from './components/sections/BookingSection';
import { FaqFooterSection } from './components/sections/FaqFooterSection';

const PortalApp = lazy(() => import('./portal/PortalApp').then((m) => ({ default: m.PortalApp })));

function MarketingSite({ navigate }: { navigate: (to: string) => void }) {
  const { scrollTo } = useLenis();
  const [selectedPlan, setSelectedPlan] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    if (plan) {
      setSelectedPlan(plan);
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectPlan = (planName: string) => {
    setSelectedPlan(planName);
    const url = new URL(window.location.href);
    url.searchParams.set('plan', planName);
    window.history.replaceState({}, '', url.toString());
    scrollTo('#booking', -1);
  };

  const handleClearPlan = () => {
    setSelectedPlan('');
    const url = new URL(window.location.href);
    url.searchParams.delete('plan');
    window.history.replaceState({}, '', url.toString());
  };

  const handleBookClick = () => scrollTo('#booking', -1);
  const openPortal = () => navigate('/portal');
  const openDemo = () => navigate('/portal?demo=1');

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <Navbar onNavigate={(href) => scrollTo(href, href === '#top' ? 0 : -1)} onOpenLms={openPortal} />

      <main>
        <HeroSection onBookClick={handleBookClick} onOpenLms={openPortal} />
        <TrustStrip />
        <AboutSection />
        <MethodSection />
        <SubjectsSection onSeeCourses={() => scrollTo('#courses', -1)} />
        <CoursesSection onSelectPlan={handleSelectPlan} />
        <StudyVaultSection
          onSelectPlan={handleSelectPlan}
          onOpenPortal={(query) => navigate(`/portal?demo=1&${query}`)}
        />
        <JourneySection />
        <PricingSection onSelectPlan={handleSelectPlan} />
        <SupportSection />
        <LmsPreviewSection onOpenLogin={openPortal} onCreateAccount={openDemo} />
        <ReviewsSection />
        <BookingSection selectedPlan={selectedPlan} onClearPlan={handleClearPlan} />
      </main>

      <FaqFooterSection onBookClick={handleBookClick} onOpenLms={openPortal} />

      <ConversionOverlay onBookClick={handleBookClick} />
    </div>
  );
}

export default function App() {
  const { pathname, navigate } = usePathname();

  if (pathname.startsWith('/portal')) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-paper" />}>
        <PortalApp onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <MarketingSite navigate={navigate} />;
}
