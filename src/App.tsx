import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { useAuth } from './hooks/useAuth';

import { Hero } from './components/sections/Hero';
import { CompanyOverview } from './components/sections/CompanyOverview';
import { BusinessProcess } from './components/sections/BusinessProcess';
import { VisualGallery } from './components/sections/VisualGallery';
import { ContactSection } from './components/sections/ContactSection';

import { ProductCatalog } from './components/products/ProductCatalog';
import { VerifiedProduct } from './types';

function normalizePath(path: string): string {
  if (!path || path === '/') {
    return '/';
  }
  return path.replace(/\/+$/, '') || '/';
}

export function App() {
  const { session, loading: authLoading, isPasswordRecovery } = useAuth();
  const [pathname, setPathname] = useState(() =>
    normalizePath(window.location.pathname)
  );
  const [selectedProductName, setSelectedProductName] = useState<
    string | undefined
  >(undefined);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (isPasswordRecovery) {
      if (pathname !== '/forgot-password' && pathname !== '/reset-password') {
        window.history.replaceState(
          {},
          '',
          `/forgot-password${window.location.search}${window.location.hash}`
        );
        setPathname('/forgot-password');
      }
      return;
    }

    if (authLoading) {
      return;
    }

    if (pathname === '/dashboard' && !session) {
      window.history.replaceState({}, '', '/login');
      setPathname('/login');
      return;
    }

    if (
      (pathname === '/login' || pathname === '/register') &&
      session &&
      Boolean(session.user?.email_confirmed_at)
    ) {
      window.history.replaceState({}, '', '/dashboard');
      setPathname('/dashboard');
    }
  }, [authLoading, isPasswordRecovery, pathname, session]);

  // When a user clicks "Enquire" on any product card or modal
  const handleEnquireProduct = (product: VerifiedProduct) => {
    setSelectedProductName(product.name);

    // Smooth scroll to the contact section (respecting reduced motion)
    const contactElement = document.getElementById('contact');

    if (contactElement) {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      contactElement.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  // Support direct URL hash navigation on initial SPA mount (e.g. /#about, /#process)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash.length <= 1) {
      return;
    }

    const targetId = hash.slice(1);
    const scrollToHashTarget = () => {
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    };

    let userInteracted = false;
    let resizeObserver: ResizeObserver | null = null;
    const cleanup = () => {
      userInteracted = true;
      resizeObserver?.disconnect();
    };

    window.addEventListener('wheel', cleanup, { passive: true, once: true });
    window.addEventListener('touchstart', cleanup, { passive: true, once: true });
    window.addEventListener('keydown', cleanup, { once: true });
    window.addEventListener('mousedown', cleanup, { once: true });

    requestAnimationFrame(scrollToHashTarget);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!userInteracted) {
          scrollToHashTarget();
        }
      });
      resizeObserver.observe(document.body);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!userInteracted) {
          requestAnimationFrame(scrollToHashTarget);
        }
      });
    }

    const handleLoad = () => {
      if (!userInteracted) {
        requestAnimationFrame(scrollToHashTarget);
      }
    };
    window.addEventListener('load', handleLoad, { once: true });

    const settleTimer = window.setTimeout(() => {
      resizeObserver?.disconnect();
    }, 2500);

    return () => {
      window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      window.removeEventListener('keydown', cleanup);
      window.removeEventListener('mousedown', cleanup);
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  // IntersectionObserver for single-run reveal animations on headings & product cards
  useEffect(() => {
    if (pathname !== '/') {
      return;
    }

    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length === 0) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
      }
    );

    revealElements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  if (pathname === '/forgot-password' || pathname === '/reset-password') {
    return <ForgotPassword />;
  }

  if (isPasswordRecovery) {
    return <ForgotPassword />;
  }

  if (pathname === '/login') {
    if (
      !authLoading &&
      session &&
      Boolean(session.user?.email_confirmed_at)
    ) {
      return (
        <main className="min-h-screen bg-abss-surface text-abss-text flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-abss-muted">
            <Loader2 size={18} className="animate-spin text-abss-amber" />
            <span>Redirecting to your dashboard…</span>
          </div>
        </main>
      );
    }
    return <Login />;
  }

  if (pathname === '/register') {
    if (
      !authLoading &&
      session &&
      Boolean(session.user?.email_confirmed_at)
    ) {
      return (
        <main className="min-h-screen bg-abss-surface text-abss-text flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-abss-muted">
            <Loader2 size={18} className="animate-spin text-abss-amber" />
            <span>Redirecting to your dashboard…</span>
          </div>
        </main>
      );
    }
    return <Register />;
  }

  if (pathname === '/dashboard') {
    if (authLoading || !session) {
      return (
        <main className="min-h-screen bg-abss-surface text-abss-text flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-abss-muted">
            <Loader2 size={18} className="animate-spin text-abss-amber" />
            <span>
              {authLoading
                ? 'Verifying your session…'
                : 'Redirecting to login…'}
            </span>
          </div>
        </main>
      );
    }
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-abss-surface text-abss-text">
      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1">

        {/* Hero */}
        <Hero />

        {/* Company Overview & Key Facts */}
        <CompanyOverview />

        {/* Product Catalogue */}
        <ProductCatalog
          onEnquireProduct={handleEnquireProduct}
        />

        {/* Wholesale Enquiry Process */}
        <BusinessProcess />

        {/* Product Gallery */}
        <VisualGallery />

        {/* Contact & Location */}
        <ContactSection
          selectedProductName={selectedProductName}
          onClearSelectedProduct={() =>
            setSelectedProductName(undefined)
          }
        />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
