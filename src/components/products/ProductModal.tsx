import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { VerifiedProduct } from '../../types';

interface ProductModalProps {
  product: VerifiedProduct | null;
  onClose: () => void;
  onEnquire: (product: VerifiedProduct) => void;
}

export function ProductModal({
  product,
  onClose,
  onEnquire,
}: ProductModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (product) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-abss-surface w-full max-w-3xl border border-abss-border relative shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(event) => event.stopPropagation()}
      >

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-abss-dark/90 text-abss-light hover:bg-abss-gold hover:text-abss-text flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-abss-gold"
          aria-label="Close product details modal"
        >
          <X size={19} />
        </button>

        <div className="overflow-y-auto">

          {/* Product image */}
          <div className="relative aspect-[16/8] w-full bg-abss-tile">

            <img
              src={product.image}
              alt={product.name}
              width={940}
              height={470}
              decoding="async"
              className="w-full h-full object-cover"
            />

            <div className="bottom-5 left-5 z-10 absolute">
              <span className="bg-abss-dark/90 text-abss-light text-xs font-semibold uppercase tracking-[0.12em] px-3 py-1.5">
                {product.category}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="p-7 sm:p-10">

            <div className="mb-7">
              <p className="eyebrow text-abss-amber mb-3">
                Product Details
              </p>

              <h2
                id="product-modal-title"
                className="font-serif font-normal tracking-[-0.01em] text-abss-text !mb-0"
              >
                {product.name}
              </h2>
            </div>

            <p className="text-abss-muted text-[1.0625rem] leading-[1.65] max-w-[60ch]">
              {product.description}
            </p>

            {/* Specifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-abss-border mt-8 border border-abss-border">
              {Object.entries({
                'Trade status': product.tradeStatus,
                'Purity / grade': product.specifications.purityGrade,
                Packaging: product.specifications.packaging,
                MOQ: product.specifications.moq,
                'Shelf life': product.specifications.shelfLife,
                Storage: product.specifications.storage,
              })
                .filter(([, value]) => Boolean(value) && !/^\[.*\]$/.test(value.trim()))
                .map(([label, value]) => (
                  <div
                    key={label}
                    className="p-4 bg-abss-card"
                  >
                    <strong className="block text-abss-text text-xs font-semibold uppercase tracking-[0.12em] mb-2">
                      {label}
                    </strong>

                    <span className="text-sm text-abss-muted leading-relaxed">
                      {value}
                    </span>
                  </div>
                ))}
            </div>

            {/* Actions */}
            <div className="pt-7 flex flex-wrap items-center gap-3">

              <button
                type="button"
                onClick={() => onEnquire(product)}
                className="button button-red flex-1 min-w-[220px]"
              >
                <span>Enquire About This Product</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="button button-outline px-7"
              >
                Close
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
