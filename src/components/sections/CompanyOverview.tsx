import { ArrowRight } from 'lucide-react';
import { companyInfo } from '../../data/company';

const companyFacts = [
  {
    label: 'Established',
    value: String(companyInfo.establishedYear),
  },
  {
    label: 'Business Role',
    value: 'Manufacturer & wholesale trader',
  },
  {
    label: 'Product Focus',
    value: 'Oil products & agricultural commodities',
  },
  {
    label: 'Location',
    value: `${companyInfo.city}, ${companyInfo.state}`,
  },
];

export function CompanyOverview() {
  return (
    <section
      id="about"
      className="section-space bg-abss-surface text-abss-text border-b border-abss-border"
    >
      <div className="page-width">
        {/* Two-column layout: Heading left, narrative right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Eyebrow + Heading */}
          <div className="lg:col-span-6 reveal">
            <p className="eyebrow text-abss-amber">Company Overview</p>

            <h2 className="!mb-0 text-abss-text font-serif font-normal tracking-[-0.01em]">
              Established in 2018. <br />
              Manufacturer & wholesale trader.
            </h2>
          </div>

          {/* Right Column: Narrative */}
          <div className="lg:col-span-6 lg:pt-9 space-y-5 text-abss-muted max-w-[60ch]">
            <p className="text-[1.0625rem] text-abss-text font-medium leading-[1.65]">
              Established in {companyInfo.establishedYear}, {companyInfo.name}{' '}
              is a {companyInfo.businessRole.toLowerCase()} offering cold
              pressed almond oil, cold pressed groundnut oil, safflower oil, and
              coconut copra.
            </p>

            <p className="text-[1.0625rem] leading-[1.65] text-abss-muted">
              We supply edible oils and coconut copra to wholesale buyers,
              processors, and commercial procurement teams. Share your target
              volume, pack format, and destination so we can quote against a
              clear buying brief.
            </p>

            <div className="pt-2">
              <a href="#products" className="text-link min-h-[44px]">
                <span>Explore Products</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Folded At-a-Glance Fact Row */}
        <div className="mt-14 pt-10 border-t border-abss-border grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10">
          {companyFacts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-muted mb-2">
                {fact.label}
              </p>
              <p className="font-serif text-lg sm:text-[22px] lg:text-[24px] font-normal leading-[1.3] text-abss-text break-words !mb-0">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
