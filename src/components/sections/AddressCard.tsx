import { MapPin, MoveUpRight, Building2, ArrowDownRight } from 'lucide-react';
import { companyInfo } from '../../data/company';

export function AddressCard() {
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    companyInfo.address
  )}`;

  return (
    <section
      id="location"
      className="relative overflow-hidden bg-[#101311] text-[#f2f0e9] py-[78px] md:py-[105px]"
    >
      {/* Subtle background detail */}
      <div className="absolute top-0 left-0 right-0 h-px bg-[#c6a15b]/30" />

      <div className="page-width relative">

        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-14">

          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#c6a15b] mb-5">
              Company location
            </p>

            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl leading-[0.88] tracking-tight">
              Karad,
              <br />
              <em>Maharashtra.</em>
            </h2>
          </div>

          <div className="lg:col-span-5 flex items-end">
            <p className="max-w-md text-sm md:text-base leading-relaxed text-[#9da29c]">
              ABSS Global Corporation is located in the MIDC Tasavade area of
              Karad, Maharashtra.
            </p>
          </div>

        </div>

        {/* Main location panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/10">

          {/* Address */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-white/10">

            <div className="flex items-start gap-5">

              <div className="w-12 h-12 rounded-full border border-[#c6a15b]/60 flex items-center justify-center flex-none">
                <MapPin
                  size={20}
                  strokeWidth={1.5}
                  className="text-[#c6a15b]"
                />
              </div>

              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#c6a15b] mb-3">
                  Registered location
                </p>

                <p className="font-display text-2xl md:text-3xl leading-tight text-[#f2f0e9] max-w-xl">
                  {companyInfo.addressLines[0]}
                  <br />
                  {companyInfo.addressLines[1]}
                </p>

                <p className="mt-3 text-sm text-[#B8BDB7]">
                  {companyInfo.city}, {companyInfo.state}{' '}
                  {companyInfo.pincode}, {companyInfo.country}
                </p>
              </div>

            </div>

            {/* Map button */}
            <div className="mt-10 pl-0 sm:pl-[68px]">

              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#c6a15b] text-[#171b18] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[#d8bd83] transition-colors"
              >
                Open in Google Maps
                <MoveUpRight size={15} />
              </a>

            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-5 bg-[#171b18] p-7 sm:p-10 lg:p-12">

            <div className="flex items-center justify-between pb-5 border-b border-white/10">

              <div className="flex items-center gap-3">
                <Building2
                  size={18}
                  strokeWidth={1.5}
                  className="text-[#c6a15b]"
                />

                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B8BDB7]">
                  Location details
                </span>
              </div>

              <ArrowDownRight
                size={17}
                className="text-[#c6a15b]"
              />

            </div>

            <dl className="mt-2">

              <div className="py-5 border-b border-white/10">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A8ADA6] mb-2">
                  Company
                </dt>

                <dd className="text-sm text-[#f2f0e9]">
                  {companyInfo.name}
                </dd>
              </div>

              <div className="py-5 border-b border-white/10">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A8ADA6] mb-2">
                  Business role
                </dt>

                <dd className="text-sm text-[#f2f0e9]">
                  {companyInfo.businessRole}
                </dd>
              </div>

              <div className="py-5 border-b border-white/10">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A8ADA6] mb-2">
                  Area
                </dt>

                <dd className="text-sm text-[#f2f0e9]">
                  {companyInfo.city}, {companyInfo.state}
                </dd>
              </div>

              <div className="py-5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A8ADA6] mb-2">
                  Pincode
                </dt>

                <dd className="font-mono text-sm text-[#c6a15b]">
                  {companyInfo.pincode}
                </dd>
              </div>

            </dl>

          </div>

        </div>

        {/* Bottom label */}
        <div className="mt-7 flex items-center justify-between">

          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#A8ADA6]">
            ABSS Global Corporation
          </p>

          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#A8ADA6]">
            MIDC · Tasavade · Karad
          </p>

        </div>

      </div>
    </section>
  );
}
