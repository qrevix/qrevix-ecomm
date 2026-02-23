import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import type { EcommProduct } from '@/lib/types';

interface ProductCardProps {
  product: EcommProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative block overflow-hidden rounded-lg transition-all hover:shadow-lg"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        {product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400 text-sm">
            No image
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.newArrival && (
            <Badge className="bg-black text-white hover:bg-black/90">New</Badge>
          )}
          {product.bestseller && (
            <Badge
              variant="secondary"
              className="bg-white text-black hover:bg-white/90"
            >
              Bestseller
            </Badge>
          )}
          {discount > 0 && (
            <Badge
              variant="destructive"
              className="bg-red-600 hover:bg-red-700"
            >
              -{discount}%
            </Badge>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-white/95 p-4 backdrop-blur-sm transition-transform group-hover:translate-y-0">
          <p className="text-center text-sm font-medium">Quick View</p>
        </div>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="font-semibold text-gray-900 transition-colors group-hover:text-gray-600">
          {product.name}
        </h3>

        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-gray-500">({product.reviewCount})</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">₹{product.price}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-500 line-through">
              ₹{product.compareAtPrice}
            </span>
          )}
        </div>

        {product.variants.colors && product.variants.colors.length > 0 && (
          <div className="flex gap-1.5">
            {product.variants.colors.slice(0, 4).map((color) => (
              <div
                key={color.name}
                className="h-5 w-5 rounded-full border-2 border-gray-200"
                style={{ backgroundColor: color.hex }}
                title={color.name}
              />
            ))}
            {product.variants.colors.length > 4 && (
              <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-200 text-xs">
                +{product.variants.colors.length - 4}
              </div>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
