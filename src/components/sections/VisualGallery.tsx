import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Lightbox } from '../common/Lightbox';
import { galleryItems } from '../../data/gallery';
import { verifiedProducts } from '../../data/products';

export function VisualGallery() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const featuredItem = galleryItems[0];
  const topSupportingItems = galleryItems.slice(1, 5);
  const bottomRowItems = galleryItems.slice(5, 8);

  const renderPicture = (src: string, alt: string, sizes: string, imgClass: string) => {
    const product = verifiedProducts.find((p) => p.image === src);
    const webpBase = src.replace(/\.jpg$/i, '');
    const nativeWidth = product?.imageWidth ?? 760;
    const nativeHeight = product?.imageHeight ?? 820;

    return (
      <picture className="block w-full h-full">
        <source
          type="image/webp"
          srcSet={`${webpBase}-480.webp 480w, ${webpBase}.webp ${nativeWidth}w`}
          sizes={sizes}
        />
        <img
          src={src}
          alt={alt}
          width={nativeWidth}
          height={nativeHeight}
          decoding="async"
          loading="lazy"
          className={imgClass}
        />
      </picture>
    );
  };

  return (
    <section
      id="gallery"
      className="section-space bg-abss-dark text-abss-light"
    >
      <div className="page-width">
        {/* Header */}
        <div className="max-w-2xl mb-12 md:mb-14 reveal">
          <p className="eyebrow text-abss-gold">ABSS Product Imagery</p>

          <h2 className="font-serif font-normal tracking-[-0.01em] text-abss-light !mb-4">
            Botanical & commodity
            <br />
            illustrative stories.
          </h2>

          <p className="text-[1.0625rem] text-abss-light-muted leading-[1.65] max-w-[60ch] !mb-0">
            A visual exploration of the ABSS product range using illustrative
            imagery.
          </p>
        </div>

        {/* Distinct asymmetric editorial layout for all 8 images */}
        <div className="grid grid-cols-2 sm:grid-cols-6 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Featured large image (index 0) */}
          {featuredItem && (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="group col-span-2 sm:col-span-6 lg:col-span-6 flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold"
              aria-label={`View ${featuredItem.label} in lightbox`}
            >
              <div className="relative w-full aspect-[10/11] lg:aspect-auto lg:flex-1 lg:min-h-[480px] overflow-hidden bg-abss-dark-secondary/45 border border-abss-dark-border">
                {renderPicture(
                  featuredItem.src,
                  featuredItem.alt,
                  '(min-width: 1024px) 580px, 92vw',
                  'w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]'
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 w-full">
                <span className="font-serif text-lg sm:text-xl font-normal text-abss-light group-hover:text-abss-gold transition-colors">
                  {featuredItem.label}
                </span>

                <span
                  className="w-8 h-8 border border-abss-dark-border flex items-center justify-center text-abss-gold group-hover:border-abss-gold group-hover:bg-abss-gold group-hover:text-abss-text transition-colors flex-none"
                  aria-hidden="true"
                >
                  <Plus size={15} />
                </span>
              </div>
            </button>
          )}

          {/* Supporting 2x2 grid next to featured image (indices 1..4) */}
          <div className="col-span-2 sm:col-span-6 lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-5">
            {topSupportingItems.map((item, offset) => {
              const index = offset + 1;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold"
                  aria-label={`View ${item.label} in lightbox`}
                >
                  <div className="relative w-full aspect-[8/9] overflow-hidden bg-abss-dark-secondary/45 border border-abss-dark-border">
                    {renderPicture(
                      item.src,
                      item.alt,
                      '(min-width: 1024px) 280px, 46vw',
                      'w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]'
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 w-full">
                    <span className="font-serif text-base sm:text-lg font-normal text-abss-light group-hover:text-abss-gold transition-colors">
                      {item.label}
                    </span>

                    <span
                      className="w-7 h-7 border border-abss-dark-border flex items-center justify-center text-abss-gold group-hover:border-abss-gold group-hover:bg-abss-gold group-hover:text-abss-text transition-colors flex-none"
                      aria-hidden="true"
                    >
                      <Plus size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom supporting 3-up row (indices 5..7) */}
          {bottomRowItems.map((item, offset) => {
            const index = offset + 5;
            const isLastMobileFull = offset === bottomRowItems.length - 1;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className={`group ${
                  isLastMobileFull ? 'col-span-2 sm:col-span-2' : 'col-span-1 sm:col-span-2'
                } lg:col-span-4 flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold`}
                aria-label={`View ${item.label} in lightbox`}
              >
                <div className="relative w-full aspect-[8/9] overflow-hidden bg-abss-dark-secondary/45 border border-abss-dark-border">
                  {renderPicture(
                    item.src,
                    item.alt,
                    '(min-width: 1024px) 380px, 46vw',
                    'w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]'
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 w-full">
                  <span className="font-serif text-base sm:text-lg font-normal text-abss-light group-hover:text-abss-gold transition-colors">
                    {item.label}
                  </span>

                  <span
                    className="w-7 h-7 border border-abss-dark-border flex items-center justify-center text-abss-gold group-hover:border-abss-gold group-hover:bg-abss-gold group-hover:text-abss-text transition-colors flex-none"
                    aria-hidden="true"
                  >
                    <Plus size={14} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom action */}
        <div className="mt-10 pt-6 border-t border-abss-dark-border flex justify-end">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group inline-flex items-center gap-2 min-h-[44px] py-2 text-xs uppercase tracking-[0.12em] font-semibold text-abss-gold hover:text-abss-light transition-colors"
          >
            <span>View full collection</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          images={galleryItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}
