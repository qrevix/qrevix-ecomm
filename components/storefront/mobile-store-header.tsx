'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { Clock } from 'lucide-react';
import { SearchBox } from './search-box';
import { PincodePopover } from './pincode-popover';
import { shortEtaLabel } from '@/lib/pincode';

type CategoryTab = { slug: string; name: string; imageUrl: string };

function CategoryCirclesSkeleton() {
  return (
    <div className="-mx-1 mt-3 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex w-14 shrink-0 flex-col items-center gap-1.5">
          <span className="h-14 w-14 animate-pulse rounded-full bg-muted" />
          <span className="h-2.5 w-10 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

function MobileCategoryCircles() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');
  const [categories, setCategories] = useState<CategoryTab[]>([]);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(
            data.map((c: { slug: string; name: string; imageUrl?: string }) => ({
              slug: c.slug,
              name: c.name,
              imageUrl: c.imageUrl || '',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const isProductsPage = pathname === '/products';

  return (
    <div className="-mx-1 mt-3 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
      <Link
        href="/products"
        className="flex w-14 shrink-0 flex-col items-center gap-1.5"
      >
        <div
          className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 bg-white ${
            isProductsPage && !activeCategory
              ? 'border-[#950EDB]'
              : 'border-border/50'
          }`}
        >
          <span className="text-lg font-bold text-[#950EDB]">All</span>
        </div>
        <span
          className={`line-clamp-2 text-center text-[10px] font-semibold leading-tight ${
            isProductsPage && !activeCategory
              ? 'text-[#950EDB]'
              : 'text-foreground/80'
          }`}
        >
          All
        </span>
      </Link>
      {categories.map((c) => {
        const isActive = isProductsPage && activeCategory === c.slug;
        return (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className="flex w-14 shrink-0 flex-col items-center gap-1.5"
          >
            <div
              className={`relative h-14 w-14 overflow-hidden rounded-full border-2 bg-white ${
                isActive ? 'border-[#950EDB]' : 'border-border/50'
              }`}
            >
              {c.imageUrl ? (
                <Image
                  src={c.imageUrl}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#F3E8FF] text-sm font-bold text-[#950EDB]">
                  {c.name[0]}
                </div>
              )}
            </div>
            <span
              className={`line-clamp-2 text-center text-[10px] font-semibold leading-tight ${
                isActive ? 'text-[#950EDB]' : 'text-foreground/80'
              }`}
            >
              {c.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function MobileStoreHeader({ initialPincode }: { initialPincode: string }) {
  const eta = shortEtaLabel(initialPincode);

  return (
    <div className="border-b border-border/30 bg-white lg:hidden">
      <div className="mx-auto max-w-[1440px] px-3 pb-3 pt-2">
        <div className="mb-2.5 flex items-center gap-2">
          <PincodePopover
            initialPincode={initialPincode}
            variant="zepto"
            className="min-w-0 flex-1"
          />
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#F3E8FF] px-2.5 py-1.5">
            <Clock className="h-3.5 w-3.5 text-[#950EDB]" />
            <span className="whitespace-nowrap text-[11px] font-bold text-[#950EDB]">
              {eta}
            </span>
          </div>
        </div>

        <SearchBox
          className="relative w-full"
          formClassName="flex h-10 w-full items-stretch overflow-hidden rounded-xl border border-border/40 bg-[#F5F5F5] focus-within:border-[#950EDB]/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#950EDB]/20"
          placeholder='Search "fresh vegetables"'
          animatedQuoteTerms={[
            '"fresh vegetables"',
            '"fresh fruits"',
            '"dairy"',
            '"electronics"',
          ]}
        />

        <Suspense fallback={<CategoryCirclesSkeleton />}>
          <MobileCategoryCircles />
        </Suspense>
      </div>
    </div>
  );
}
