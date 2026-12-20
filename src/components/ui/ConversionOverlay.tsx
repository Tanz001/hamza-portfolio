import { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import content from '../../data/content.json';

interface ConversionOverlayProps {
  onBookClick: () => void;
}

export function ConversionOverlay({ onBookClick }: ConversionOverlayProps) {
  const [hideMobileBar, setHideMobileBar] = useState(false);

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
        className={`fixed z-40 right-5 bottom-20 md:bottom-6 h-14 w-14 rounded-full bg-mint text-white shadow-[0_12px_28px_-8px_rgba(31,169,122,0.55)] flex items-center justify-center hover:scale-105 transition-transform focus-visible:outline-2 focus-visible:outline-cobalt ${
          hideMobileBar ? 'bottom-6' : ''
        }`}
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Mobile sticky bottom CTA bar (hides inside #booking) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 md:hidden px-4 pb-3 pt-2 bg-paper/95 backdrop-blur-md border-t border-line transition-transform duration-300 ${
          hideMobileBar ? 'translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={onBookClick}
          className="w-full h-12 rounded-full bg-cobalt text-white font-medium text-sm inline-flex items-center justify-center gap-2"
        >
          <span>Book Free Trial</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
