import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import content from '../../data/content.json';

interface NavbarProps {
  onNavigate: (href: string) => void;
  onOpenLms: () => void;
}

const NAV_LINKS = [
  { label: 'Method', href: '#method', id: 'method' },
  { label: 'Courses', href: '#courses', id: 'courses' },
  { label: 'Study Vault', href: '#vault', id: 'vault' },
  { label: 'Pricing', href: '#pricing', id: 'pricing' },
  { label: 'FAQ', href: '#faq', id: 'faq' },
];

export function Navbar({ onNavigate, onOpenLms }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        if (mobileOpen) {
          setHidden(false);
        } else if (currentY > 120 && currentY > lastY + 8) {
          setHidden(true);
        } else if (currentY < lastY - 8 || currentY < 80) {
          setHidden(false);
        }
        lastY = currentY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileOpen]);

  // Track active section link
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    NAV_LINKS.forEach((link) => {
      const el = document.getElementById(link.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Lock body scroll on mobile menu open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <>
      <header
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-[1160px] h-16 rounded-full bg-white/85 backdrop-blur-md border border-line shadow-[0_8px_28px_-12px_rgba(14,17,22,0.12)] px-4 sm:px-6 flex items-center justify-between gap-4 transition-transform duration-350 ease-out ${
          hidden ? '-translate-y-[140%]' : 'translate-y-0'
        }`}
      >
        {/* Left: Wordmark + small mono credential tag */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#top');
          }}
          className="inline-flex items-baseline gap-2.5 whitespace-nowrap shrink-0 group"
          aria-label="Hamza Qaiser Home"
        >
          <span className="font-display text-[24px] leading-none text-ink tracking-tight">
            {content.brand.name}
          </span>
          <span className="hidden lg:inline-block mono-label text-[10px] text-muted border-l border-line pl-2.5">
            {content.brand.credentialTag}
          </span>
        </a>

        {/* Center: Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`relative py-1 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-cobalt"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenLms}
            className="text-[14px] font-medium text-ink-soft hover:text-cobalt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Student LMS
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('#booking')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-cobalt text-white text-[13px] font-medium hover:bg-cobalt-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Right */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('#booking')}
            className="inline-flex items-center h-9 px-3.5 rounded-full bg-cobalt text-white text-[12px] font-medium whitespace-nowrap shrink-0"
          >
            Book Trial
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Full-screen Paper Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-paper flex flex-col justify-between px-6 pt-28 pb-10 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                style={{ transitionDelay: `${idx * 45}ms` }}
                className="font-display text-5xl text-ink py-1.5 border-b border-line/70 flex items-center justify-between hover:text-cobalt transition-colors"
              >
                <span>{link.label}</span>
                <span className="mono-label text-muted">0{idx + 1}</span>
              </a>
            ))}
          </nav>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLms();
              }}
              className="w-full h-12 rounded-full border border-ink text-ink font-medium text-sm"
            >
              Open Student LMS Preview
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('#booking')}
              className="btn-primary w-full"
            >
              <span>Book Free 30-Min Trial</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
