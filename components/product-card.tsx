import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Leaf, Star } from 'lucide-react';
import type { EcommProduct } from '@/lib/types';

interface ProductCardProps {
  product: EcommProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) *
          100
      )
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
    >
      <div className="relative aspect-square overflow-hidden bg-secondary/40">
        {product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Leaf className="h-10 w-10 opacity-30" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.featured && (
            <Badge className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-primary-foreground hover:bg-primary">
              Fresh pick
            </Badge>
          )}
          {product.newArrival && (
            <Badge
              variant="secondary"
              className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-primary shadow-sm hover:bg-white"
            >
              New
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white hover:bg-amber-500">
              -{discount}%
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.categoryName && (
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {product.categoryName}
          </p>
        )}
        <h3 className="font-display text-base font-semibold text-foreground transition-colors group-hover:text-primary">
          {product.name}
        </h3>

        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-medium text-foreground">
              {product.rating.toFixed(1)}
            </span>
            <span>({product.reviewCount})</span>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold text-primary">
              ₹{product.price}
              {product.unit && product.unit !== 'piece' && (
                <span className="ml-1 text-xs font-medium text-muted-foreground">
                  / {product.unit}
                </span>
              )}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm text-muted-foreground line-through">
                ₹{product.compareAtPrice}
              </span>
            )}
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            View
          </span>
        </div>
      </div>
    </Link>
  );
}
