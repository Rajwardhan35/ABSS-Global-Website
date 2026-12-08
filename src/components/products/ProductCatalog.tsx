import { useState, useMemo } from 'react';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';
import { verifiedProducts } from '../../data/products';
import { VerifiedProduct } from '../../types';

interface ProductCatalogProps {
  onEnquireProduct: (product: VerifiedProduct) => void;
}

export function ProductCatalog({ onEnquireProduct }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalProduct, setActiveModalProduct] =
    useState<VerifiedProduct | null>(null);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(verifiedProducts.map((product) => product.category))),
    []
  );

  const hasMultipleCategories = uniqueCategories.length > 1;

  const categories = useMemo(
    () => [
      {
        id: 'all',
        label: `All Products (${verifiedProducts.length})`,
      },
      ...uniqueCategories.map((category) => ({
        id: category,
        label: `${category} (${
          verifiedProducts.filter((product) => product.category === category)
            .length
        })`,
      })),
    ],
    [uniqueCategories]
  );

  const filteredProducts =
    !hasMultipleCategories || selectedCategory === 'all'
      ? verifiedProducts
      : verifiedProducts.filter(
          (product) => product.category === selectedCategory
        );

  const handleEnquireFromModal = (product: VerifiedProduct) => {
    setActiveModalProduct(null);
    onEnquireProduct(product);
  };

  return (
    <section
      id="products"
      className="section-space bg-abss-surface"
    >
      <div className="page-width">
        {/* Section heading with intro text directly underneath */}
        <div className="max-w-2xl mb-10 md:mb-12 reveal">
          <p className="eyebrow text-abss-amber">ABSS Product Range</p>

          <h2 className="font-serif font-normal tracking-[-0.01em] text-abss-text !mb-4">
            Products for wholesale <br />
            and commercial requirements.
          </h2>

          <p className="text-[1.0625rem] leading-[1.65] text-abss-muted max-w-[60ch] !mb-0">
            Explore the ABSS Global Corporation oil product range. Select a
            product to view details or send a wholesale enquiry.
          </p>
        </div>

        {/* Category filters: shown only when more than one category exists */}
        {hasMultipleCategories && (
          <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-abss-border pb-5">
            {categories.map((category) => {
              const isActive = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2.5 text-xs uppercase tracking-[0.1em] font-semibold transition-colors border ${
                    isActive
                      ? 'bg-abss-dark border-abss-dark text-abss-light'
                      : 'bg-transparent border-abss-border text-abss-muted hover:border-abss-amber hover:text-abss-text'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Product grid: 4 columns >=1100px, 2 columns below */}
        <div className="grid grid-cols-2 min-[1100px]:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              revealIndex={index}
              showCategory={hasMultipleCategories}
              onSelect={setActiveModalProduct}
              onEnquire={onEnquireProduct}
            />
          ))}
        </div>
      </div>

      {/* Product detail modal */}
      <ProductModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        onEnquire={handleEnquireFromModal}
      />
    </section>
  );
}
