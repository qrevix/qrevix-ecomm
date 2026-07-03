'use client';

import { type EcommProduct, type CategoryVariant } from '@/lib/types';
import { ProductCardMobile } from './product-card-mobile';

interface ProductCardProps {
  product: EcommProduct;
  variant?: CategoryVariant;
  etaLabel?: string;
  sizes?: string;
  layout?: 'grid' | 'rail';
}

/** Zepto-style product card for all screen sizes (web + mobile). */
export function ProductCard({ product, layout = 'grid' }: ProductCardProps) {
  return <ProductCardMobile product={product} variant={layout} />;
}
