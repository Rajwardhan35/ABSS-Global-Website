import { ArrowRight } from 'lucide-react';
import { VerifiedProduct } from '../../types';

interface ProductCardProps {
  product: VerifiedProduct;
  revealIndex?: number;
  showCategory?: boolean;
  onSelect: (product: VerifiedProduct) => void;
  onEnquire: (product: VerifiedProduct) => void;
}

export function ProductCard({
  product,
  revealIndex = 0,
  showCategory = false,
  onSelect,
  onEnquire,
}: ProductCardProps) {
  const webpBase = product.image.replace(/\.jpg$/i, '');
  const nativeWidth = product.imageWidth ?? 760;
  const nativeHeight = product.imageHeight ?? 820;
  const staggerDelay = (revealIndex % 4) * 50;

  return (
    <article
      className="reveal group bg-abss-card border border-abss-border flex flex-col h-full"
      style={{ transitionDelay: `${staggerDelay}ms` }}
    >
      {/* Product image tile: opens Details modal */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="block w-full aspect-[8/9] overflow-hidden bg-abss-tile text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold focus-visible:ring-inset"
        aria-label={`View details for ${product.name}`}
      >
        <picture className="block w-full h-full">
          <source
            type="image/webp"
            srcSet={`${webpBase}-480.webp 480w, ${webpBase}.webp ${nativeWidth}w`}
            sizes="(min-width: 1100px) 292px, 46vw"
          />
          <img
            src={product.image}
            alt={product.name}
            width={nativeWidth}
            height={nativeHeight}
            decoding="async"
            loading="lazy"
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]"
          />
        </picture>
      </button>

      {/* Card content */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col">
        {showCategory && (
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-abss-dark-secondary mb-1.5">
            {product.category}
          </p>
        )}

        <h3 className="font-serif text-lg sm:text-[21px] font-normal leading-[1.28] text-abss-text mb-2">
          {product.name}
        </h3>

        <p className="text-sm sm:text-[15px] leading-[1.6] text-abss-muted line-clamp-3 mb-4">
          {product.description}
        </p>

        {/* Action row pinned to bottom */}
        <div className="mt-auto pt-2 border-t border-abss-border flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onEnquire(product)}
            className="group/enquire inline-flex items-center gap-1.5 min-h-[44px] py-2 text-[13px] sm:text-sm font-semibold text-abss-amber hover:text-abss-amber-hover transition-colors"
          >
            <span>Enquire</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover/enquire:translate-x-1"
            />
          </button>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className="inline-flex items-center min-h-[44px] py-2 text-[13px] sm:text-sm font-medium text-abss-muted hover:text-abss-text transition-colors"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
