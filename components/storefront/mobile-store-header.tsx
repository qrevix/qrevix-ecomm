'use client';

import { Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Zap } from 'lucide-react';
import { SearchBox } from './search-box';
import { PincodePopover } from './pincode-popover';
import { CartIcon } from './cart-icon';
import { AccountMenu } from './account-menu';
import { shortEtaLabel } from '@/lib/pincode';
import { useStoreBoot } from './store-boot-provider';
import { cn } from '@/lib/utils';

function MobileCategoryTextTabs({
  compact = false,
  categories,
}: {
  compact?: boolean;
  categories: { slug: string; name: string }[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');
  const featured = searchParams.get('featured');
  const isProductsPage = pathname === '/products';
  const isHome = pathname === '/';

  return (
    <div
      className={cn(
        'flex gap-0.5 overflow-x-auto border-b border-border/30 scrollbar-none',
        compact ? 'mt-2' : 'mt-2.5'
      )}
    >
      <Link
        href="/"
        className={cn(
          'shrink-0 border-b-2 px-2 pb-2 pt-1 text-[12px] font-semibold transition-colors',
          isHome
            ? 'border-foreground text-foreground'
            : 'border-transparent text-muted-foreground'
        )}
      >
        All
      </Link>
      {categories.map((c) => {
        const isActive = isProductsPage && activeCategory === c.slug;
        return (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className={cn(
              'shrink-0 border-b-2 px-2 pb-2 pt-1 text-[12px] font-semibold transition-colors',
              isActive
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground'
            )}
          >
            {c.name}
          </Link>
        );
      })}
      {featured === 'true' && (
        <span className="shrink-0 border-b-2 border-foreground px-2 pb-2 pt-1 text-[12px] font-semibold text-foreground">
          Deals
        </span>
      )}
    </div>
  );
}

export function MobileStoreHeader({ initialPincode }: { initialPincode: string }) {
  const eta = shortEtaLabel(initialPincode);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isProducts = pathname === '/products';
  const { categories, ready } = useStoreBoot();
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const setHeight = () => {
      document.documentElement.style.setProperty(
        '--mobile-header-h',
        `${el.offsetHeight}px`
      );
    };

    setHeight();
    const ro = new ResizeObserver(setHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready, isHome, isProducts, categories.length]);

  if (!ready) return null;

  return (
    <>
      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 border-b border-border/30 bg-secondary shadow-sm md:hidden"
      >
        <div className="mx-auto max-w-[1440px] px-3 pb-2 pt-2">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 fill-primary text-primary" />
              <span className="text-sm font-bold tracking-tight text-foreground">
                {eta}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <CartIcon />
              <div className="max-md:[&_button]:h-7 max-md:[&_button]:px-1.5 max-md:[&_button]:text-[11px]">
                <AccountMenu />
              </div>
            </div>
          </div>

          <PincodePopover
            initialPincode={initialPincode}
            variant="zepto"
            className="w-full"
          />

          <div className="mt-2">
            <SearchBox
              className="relative w-full"
              formClassName="flex h-10 w-full items-stretch overflow-hidden rounded-xl border border-border/40 bg-white shadow-sm focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/20"
              placeholder='Search "milk"'
              animatedQuoteTerms={[
                '"milk"',
                '"atta & more"',
                '"fresh vegetables"',
                '"fruits"',
              ]}
            />
          </div>

          {(isProducts || isHome) && categories.length > 0 && (
            <Suspense fallback={null}>
              <MobileCategoryTextTabs compact={isProducts} categories={categories} />
            </Suspense>
          )}
        </div>
      </div>
      <div
        className="shrink-0 md:hidden"
        style={{ height: 'var(--mobile-header-h, 0px)' }}
        aria-hidden
      />
    </>
  );
}
