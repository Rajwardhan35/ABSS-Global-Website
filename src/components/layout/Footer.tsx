import { MapPin, ArrowUp, ArrowRight } from 'lucide-react';

import { ABSSLogo } from '../common/ABSSLogo';
import { companyInfo } from '../../data/company';
import { verifiedProducts } from '../../data/products';

export function Footer() {
  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="bg-abss-dark text-abss-light border-t border-abss-dark-border">
      <div className="page-width">
        {/* Main footer */}
        <div className="py-16 md:py-20">
          {/* Top brand row */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 pb-12 border-b border-abss-dark-border">
            <div>
              <div className="mb-6">
                <ABSSLogo variant="light" />
              </div>

              <p className="font-serif text-2xl md:text-[28px] font-normal leading-tight max-w-md text-abss-light !mb-0">
                Quality rooted in every drop.
              </p>
            </div>

            <a
              href="#contact"
              className="button button-red self-start lg:self-auto"
            >
              <span>Wholesale Enquiry</span>
              <ArrowRight size={15} />
            </a>
          </div>

          {/* Footer columns: 2-col stack on mobile/tablet, 4-col on desktop/laptop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 sm:gap-10 lg:gap-12 pt-12">
            {/* Company */}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-gold mb-5">
                Company
              </p>

              <p className="text-sm leading-6 text-abss-light-muted max-w-xs !mb-0">
                {companyInfo.businessRole}. Established in{' '}
                {companyInfo.establishedYear}.
              </p>
            </div>

            {/* Products */}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-gold mb-5">
                Products
              </p>

              <ul className="space-y-2.5">
                {verifiedProducts.map((product) => (
                  <li key={product.id}>
                    <a
                      href="#products"
                      className="group flex items-center justify-between gap-3 text-sm leading-6 text-abss-light-muted hover:text-abss-light transition-colors"
                    >
                      <span>{product.name}</span>

                      <ArrowRight
                        size={13}
                        className="text-abss-gold opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigation */}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-gold mb-5">
                Navigation
              </p>

              <ul className="space-y-2.5">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'About', href: '#about' },
                  { label: 'Products', href: '#products' },
                  { label: 'Process', href: '#process' },
                  { label: 'Gallery', href: '#gallery' },
                  { label: 'Contact', href: '#contact' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="block text-sm leading-6 text-abss-light-muted hover:text-abss-light transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Location */}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-gold mb-5">
                Location
              </p>

              <div className="flex items-start gap-3">
                <MapPin
                  size={17}
                  strokeWidth={1.5}
                  className="text-abss-gold flex-none mt-1"
                />

                <p className="text-sm leading-6 text-abss-light-muted !mb-0">
                  {companyInfo.addressLines[0]}
                  <br />
                  {companyInfo.addressLines[1]}
                </p>
              </div>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 mt-3 min-h-[44px] text-xs uppercase tracking-[0.12em] font-semibold text-abss-gold hover:text-abss-light transition-colors"
              >
                <span>View location</span>
                <ArrowRight size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-abss-dark-border py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.12em] text-abss-light-muted !mb-0">
              © {new Date().getFullYear()} {companyInfo.name}
            </p>

            <p className="text-xs text-abss-light-muted/85 !mb-0">
              Visual references are illustrative and are not photographs of ABSS
              facilities.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-3 self-start md:self-auto min-h-[44px] text-xs uppercase tracking-[0.14em] font-medium text-abss-light-muted hover:text-abss-gold transition-colors"
            aria-label="Back to top"
          >
            <span>Back to top</span>

            <span className="w-7 h-7 border border-abss-dark-border flex items-center justify-center group-hover:border-abss-gold transition-colors">
              <ArrowUp size={13} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
