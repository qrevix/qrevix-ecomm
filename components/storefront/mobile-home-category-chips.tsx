'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { useStoreBoot } from './store-boot-provider';
import { cn } from '@/lib/utils';

export function MobileHomeCategoryChips() {
  const { categories, ready } = useStoreBoot();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');
  const isProductsPage = pathname === '/products';

  if (!ready || pathname !== '/' || categories.length === 0) return null;

  return (
    <div className="border-b border-border/20 bg-white md:hidden">
      <div className="mx-auto max-w-[1440px] px-3">
        <Suspense fallback={null}>
          <div className="flex gap-2.5 overflow-x-auto py-2 scrollbar-none">
            {categories.map((c) => {
              const isActive = isProductsPage && activeCategory === c.slug;
              return (
                <Link
                  key={c.slug}
                  href={`/products?category=${c.slug}`}
                  className="flex w-14 shrink-0 flex-col items-center gap-1"
                >
                  <div
                    className={cn(
                      'relative h-11 w-11 overflow-hidden rounded-full border bg-white',
                      isActive
                        ? 'border-primary ring-1 ring-primary/25'
                        : 'border-border/50'
                    )}
                  >
                    {c.imageUrl ? (
                      <Image
                        src={c.imageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="44px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-secondary text-xs font-bold text-primary">
                        {c.name[0]}
                      </div>
                    )}
                  </div>
                  <span
                    className={cn(
                      'line-clamp-2 text-center text-[9px] font-semibold leading-tight',
                      isActive ? 'text-primary' : 'text-foreground/70'
                    )}
                  >
                    {c.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </Suspense>
      </div>
    </div>
  );
}
