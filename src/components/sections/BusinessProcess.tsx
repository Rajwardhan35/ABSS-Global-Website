import { ArrowRight } from 'lucide-react';
import { procurementSteps } from '../../data/process';

export function BusinessProcess() {
  return (
    <section
      id="process"
      className="section-space bg-abss-card text-abss-text border-y border-abss-border"
    >
      <div className="page-width">
        {/* Header with intro stacked directly beneath */}
        <div className="max-w-2xl mb-14 reveal">
          <p className="eyebrow text-abss-amber">Working together</p>

          <h2 className="font-serif font-normal tracking-[-0.01em] text-abss-text !mb-4">
            A structured
            <br />
            enquiry process.
          </h2>

          <p className="text-[1.0625rem] leading-[1.65] text-abss-muted max-w-[60ch] !mb-0">
            From your initial requirement to order coordination, each step is
            discussed directly with ABSS Global Corporation.
          </p>
        </div>

        {/* Desktop / Laptop timeline (>=1024px): line ends cleanly at step 04 */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-8">
          {procurementSteps.map((step, index) => (
            <div key={step.stepNumber} className="relative">
              <div className="relative flex items-center">
                <div className="relative z-10 w-14 h-14 rounded-full bg-abss-card border border-abss-gold flex items-center justify-center flex-none">
                  <span className="font-serif text-lg font-normal text-abss-amber">
                    {step.stepNumber}
                  </span>
                </div>

                {index < procurementSteps.length - 1 && (
                  <div
                    className="h-px bg-abss-border flex-1 -mr-8"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="pt-6 pr-2">
                <h3 className="font-serif text-[22px] font-normal leading-[1.25] text-abss-text mb-3">
                  {step.title}
                </h3>

                <p className="text-base leading-[1.6] text-abss-muted !mb-0">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet (640-1023px): 2x2 grid with connector hidden */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:hidden gap-5">
          {procurementSteps.map((step) => (
            <div
              key={step.stepNumber}
              className="border border-abss-border bg-abss-surface p-6"
            >
              <div className="w-11 h-11 rounded-full bg-abss-card border border-abss-gold flex items-center justify-center mb-5">
                <span className="font-serif text-base font-normal text-abss-amber">
                  {step.stepNumber}
                </span>
              </div>

              <h3 className="font-serif text-[22px] font-normal leading-[1.25] text-abss-text mb-2">
                {step.title}
              </h3>

              <p className="text-base leading-[1.6] text-abss-muted !mb-0">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Mobile (<640px): vertical timeline with line at left */}
        <div className="sm:hidden">
          {procurementSteps.map((step, index) => (
            <div key={step.stepNumber} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-abss-card border border-abss-gold flex items-center justify-center flex-none">
                  <span className="font-serif text-sm font-normal text-abss-amber">
                    {step.stepNumber}
                  </span>
                </div>

                {index < procurementSteps.length - 1 && (
                  <div
                    className="w-px flex-1 bg-abss-border my-2"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div
                className={
                  index < procurementSteps.length - 1 ? 'pb-8 pt-1' : 'pt-1'
                }
              >
                <h3 className="font-serif text-[20px] font-normal leading-[1.25] text-abss-text mb-1.5">
                  {step.title}
                </h3>

                <p className="text-base leading-[1.6] text-abss-muted !mb-0">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA strip */}
        <div className="mt-12 md:mt-16 border-t border-abss-border pt-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-muted mb-1.5">
              Ready to discuss your requirement?
            </p>

            <p className="text-base text-abss-text !mb-0">
              Share your product, volume and destination details.
            </p>
          </div>

          <a href="#contact" className="button button-red self-start md:self-auto">
            <span>Start an enquiry</span>
            <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
