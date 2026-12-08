import { GalleryItem } from '../types';
import { verifiedProducts } from './products';

/**
 * Gallery imagery uses the same approved product imagery
 * already used by the public product catalogue.
 */
export const galleryItems: GalleryItem[] = verifiedProducts.map((product) => ({
  src: product.image,
  alt: `${product.name} product imagery`,
  label: product.name,
  disclaimer: '',
}));
