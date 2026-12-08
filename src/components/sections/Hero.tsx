import { ArrowRight, MapPin } from 'lucide-react';
import { companyInfo } from '../../data/company';

export function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[540px] sm:min-h-[600px] md:min-h-[80vh] bg-abss-dark text-abss-light flex items-center overflow-hidden"
    >
      {/* Uploaded hero background photo */}
      <div
        className="hero-bg-photo absolute inset-0"
        aria-hidden="true"
      />

      {/* Forest-green overlay for text readability while keeping bottles visible */}
      <div
        className="hero-bg-overlay absolute inset-0"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="page-width relative z-20 py-12 sm:py-20 md:py-24 w-full">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="hero-content-reveal">
            <p className="eyebrow text-abss-gold">
              {companyInfo.businessRole} · Est. {companyInfo.establishedYear}
            </p>
          </div>

          {/* Headline */}
          <div className="hero-content-reveal hero-content-delay-1">
            <h1 className="font-serif font-normal tracking-[-0.01em] text-abss-light mb-7">
              Quality rooted
              <br />
              in every drop.
            </h1>
          </div>

          {/* Description */}
          <div className="hero-content-reveal hero-content-delay-2">
            <p className="text-[1.0625rem] text-abss-light/85 leading-[1.65] max-w-[60ch] mb-10">
              {companyInfo.name} is a{' '}
              {companyInfo.businessRole.toLowerCase()} of oil products and
              agricultural commodities, established in{' '}
              {companyInfo.establishedYear}.
            </p>
          </div>

          {/* CTAs: one primary button + one text link, uniform ArrowRight */}
          <div className="hero-content-reveal hero-content-delay-3 flex flex-wrap items-center gap-6">
            <a href="#products" className="group button button-red">
              <span>Explore Products</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </a>

            <a
              href="#contact"
              className="group inline-flex items-center gap-2 min-h-[44px] py-2 text-sm font-semibold text-abss-light hover:text-abss-gold transition-colors"
            >
              <span className="border-b border-abss-gold pb-1">
                Make an Enquiry
              </span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>

        {/* Bottom facts strip */}
        <div className="mt-10 sm:mt-16 md:mt-20 pt-5 sm:pt-6 border-t border-abss-dark-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.12em] text-abss-light-muted">
          <div className="flex items-center gap-2.5">
            <MapPin size={14} className="text-abss-gold flex-none" />
            <span>
              {companyInfo.city}, {companyInfo.state}, {companyInfo.country}
            </span>
          </div>
          <span className="text-abss-gold" aria-hidden="true">
            ·
          </span>
          <span>Est. {companyInfo.establishedYear}</span>
        </div>
      </div>
    </section>
  );
}
