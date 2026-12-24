import { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import content from '../../data/content.json';

interface ConversionOverlayProps {
  onBookClick: () => void;
}

export function ConversionOverlay({ onBookClick }: ConversionOverlayProps) {
  const [hideMobileBar, setHideMobileBar] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  useEffect(() => {
    const bookingEl = document.getElementById('booking');
    if (!bookingEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHideMobileBar(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(bookingEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setShowWhatsApp(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappHref = `https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(
    content.brand.whatsappPrefill
  )}`;

  return (
    <>
      {/* Floating WhatsApp button (56px, Mint) */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message Hamza Qaiser on WhatsApp"
        className={`fixed z-40 right-5 md:bottom-6 h-14 w-14 rounded-full bg-mint text-white flex items-center justify-center hover:scale-105 transition-all focus-visible:outline-2 focus-visible:outline-cobalt ${
          hideMobileBar ? 'bottom-20 max-md:invisible' : 'bottom-20'
        } ${showWhatsApp ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Mobile sticky bottom CTA bar (hides inside #booking) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 md:hidden px-4 pb-3 pt-2 bg-white border-t border-line transition-transform duration-300 ${
          hideMobileBar || !showWhatsApp ? 'translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={onBookClick}
          className="w-full h-12 rounded-full bg-cobalt text-white font-medium text-sm inline-flex items-center justify-center gap-2"
        >
          <span>Book a free 30-min trial</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
