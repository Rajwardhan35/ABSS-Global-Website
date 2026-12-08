import { useState, useEffect } from 'react';
import {
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { ABSSLogo } from '../common/ABSSLogo';
import { useAuth } from '../../hooks/useAuth';

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Process', href: '#process' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const { session, loading: authLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScrollState = () => {
      const scrollPosition = window.scrollY;

      if (scrollPosition < 40) {
        setActiveSection('home');
        return;
      }

      const nearBottom =
        window.innerHeight + scrollPosition >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActiveSection('contact');
      }
    };

    const observedIds = navItems.map((item) => item.href.substring(1));
    const sectionElements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const visibleEntries = new Map<string, IntersectionObserverEntry>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleEntries.set(entry.target.id, entry);
        });

        if (window.scrollY < 40) {
          setActiveSection('home');
          return;
        }

        const nearBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 24;
        if (nearBottom) {
          setActiveSection('contact');
          return;
        }

        const intersecting = Array.from(visibleEntries.values()).filter(
          (entry) => entry.isIntersecting
        );

        if (intersecting.length > 0) {
          intersecting.sort(
            (a, b) => b.intersectionRect.height - a.intersectionRect.height
          );
          setActiveSection(intersecting[0].target.id);
        }
      },
      {
        rootMargin: '-64px 0px -45% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    sectionElements.forEach((el) => observer.observe(el));

    handleScrollState();
    window.addEventListener('scroll', handleScrollState, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollState);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => {
    document.body.style.overflow = '';
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    try {
      await signOut();
      closeMenu();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 sm:h-[72px] bg-abss-dark text-abss-light border-b border-abss-dark-border">
      <div className="page-width h-full flex items-center justify-between">
        {/* LOGO */}
        <a
          href="#home"
          onClick={closeMenu}
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold min-h-[44px]"
          aria-label="ABSS Global Corporation Home"
        >
          <ABSSLogo variant="light" />
        </a>

        {/* DESKTOP NAV (>=1100px so 640-1099px uses clean hamburger drawer) */}
        <nav
          className="hidden min-[1100px]:flex items-center gap-6 xl:gap-7 text-sm font-medium"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const sectionId = item.href.substring(1);
            const isActive = activeSection === sectionId;

            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-2 transition-colors duration-200 ${
                  isActive
                    ? 'text-abss-gold'
                    : 'text-abss-light/80 hover:text-abss-light'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-px bg-abss-gold"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}

          {/* AUTH + ENQUIRE */}
          <div className="flex items-center gap-4 ml-3 pl-5 border-l border-abss-dark-border">
            {!authLoading && session ? (
              <>
                <a
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-abss-light/85 hover:text-abss-gold transition-colors"
                >
                  <LayoutDashboard size={15} />
                  <span>Dashboard</span>
                </a>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-abss-light/85 hover:text-abss-gold transition-colors disabled:opacity-60"
                >
                  {signingOut ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <LogOut size={15} />
                  )}
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <a
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-abss-light/85 hover:text-abss-gold transition-colors"
                >
                  <LogIn size={15} />
                  <span>Login</span>
                </a>

                <a
                  href="/register"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-abss-light/85 hover:text-abss-gold transition-colors"
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </a>
              </>
            )}

            <a
              href="#contact"
              className="group inline-flex items-center gap-2 bg-abss-gold text-abss-text rounded-[2px] px-4 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-abss-gold-hover active:translate-y-[1px]"
            >
              <span>Enquire Now</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </nav>

        {/* MOBILE / TABLET MENU BUTTON */}
        <button
          type="button"
          className="min-[1100px]:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 -mr-2 text-abss-light hover:text-abss-gold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MOBILE / TABLET MENU DRAWER */}
      {menuOpen && (
        <div
          className="min-[1100px]:hidden fixed inset-x-0 top-16 sm:top-[72px] bottom-0 bg-abss-dark text-abss-light z-30 border-t border-abss-dark-border flex flex-col justify-between p-6 overflow-y-auto"
          role="dialog"
          aria-label="Mobile menu"
        >
          <nav className="flex flex-col text-base font-medium">
            {navItems.map((item) => {
              const sectionId = item.href.substring(1);
              const isActive = activeSection === sectionId;

              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`group min-h-[48px] py-3.5 border-b border-abss-dark-border flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-abss-gold'
                      : 'text-abss-light/85 hover:text-abss-light'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    size={16}
                    className="opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                  />
                </a>
              );
            })}
          </nav>

          {/* MOBILE BUTTONS */}
          <div className="pt-6 border-t border-abss-dark-border space-y-3">
            {!authLoading && session ? (
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="/dashboard"
                  onClick={closeMenu}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 py-3 border border-abss-dark-border rounded-[2px] text-sm font-medium text-abss-light/90 hover:text-abss-gold hover:border-abss-gold transition-colors"
                >
                  <LayoutDashboard size={16} />
                  <span>Dashboard</span>
                </a>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 py-3 border border-abss-dark-border rounded-[2px] text-sm font-medium text-abss-light/90 hover:text-abss-gold hover:border-abss-gold transition-colors disabled:opacity-60"
                >
                  {signingOut ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="/login"
                  onClick={closeMenu}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 py-3 border border-abss-dark-border rounded-[2px] text-sm font-medium text-abss-light/90 hover:text-abss-gold hover:border-abss-gold transition-colors"
                >
                  <LogIn size={16} />
                  <span>Login</span>
                </a>

                <a
                  href="/register"
                  onClick={closeMenu}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 py-3 border border-abss-dark-border rounded-[2px] text-sm font-medium text-abss-light/90 hover:text-abss-gold hover:border-abss-gold transition-colors"
                >
                  <UserPlus size={16} />
                  <span>Register</span>
                </a>
              </div>
            )}

            <a
              href="#contact"
              onClick={closeMenu}
              className="group w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-abss-gold text-abss-text rounded-[2px] px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-abss-gold-hover active:translate-y-[1px]"
            >
              <span>Wholesale Enquiry</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
