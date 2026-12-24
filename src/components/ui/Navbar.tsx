import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import content from '../../data/content.json';

interface NavbarProps {
  onNavigate: (href: string) => void;
  onOpenLms: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Method', href: '#method', id: 'method' },
  { label: 'Courses', href: '#courses', id: 'courses' },
  { label: 'Demos', href: '#vault', id: 'vault' },
  { label: 'Pricing', href: '#pricing', id: 'pricing' },
  { label: 'FAQ', href: '#faq', id: 'faq' },
];

export function Navbar({ onNavigate, onOpenLms }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        setSolid(currentY > 60);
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

    handleScroll();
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

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  const light = solid || mobileOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color] duration-400 ease-out ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${light ? 'bg-white text-ink' : 'bg-transparent text-white'}`}
      >
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#top');
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
            aria-label="Hamza Qaiser, back to top"
          >
            <svg viewBox="0 0 34 30" className="h-7 w-8" fill="none" aria-hidden="true">
              <path d="M4 3C7 35 25 35 28 3" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <path d="M10 28 32 13" stroke={light ? '#2340F0' : '#E4FF45'} strokeWidth="3.4" strokeLinecap="round" />
            </svg>
            <span className="font-display text-[21px] leading-none">{content.brand.name}</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="group relative py-3 text-[15px] font-medium"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-2 h-0.5 origin-left bg-current transition-transform duration-300 group-hover:scale-x-100 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-5">
            <button type="button" onClick={onOpenLms} className="hidden py-3 text-[15px] font-medium lg:block">
              Student portal
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('#booking')}
              className={`h-11 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors ${
                light ? 'bg-cobalt text-white hover:bg-ink' : 'bg-white text-ink hover:bg-highlighter'
              }`}
            >
              Book a trial
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="grid h-11 w-11 place-items-center lg:hidden"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="squared fixed inset-0 z-[45] flex flex-col justify-between overflow-y-auto bg-white px-5 pb-8 pt-24 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="font-display py-2 text-[44px] leading-none text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-8 grid gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLms();
              }}
              className="btn-secondary bg-white"
            >
              Student portal
            </button>
            <button type="button" onClick={() => handleNavClick('#booking')} className="btn-primary">
              Book a free 30-min trial
              <ArrowRight className="btn-arrow h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
