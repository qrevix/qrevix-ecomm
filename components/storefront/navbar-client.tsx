'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { FileText } from 'lucide-react';
import { SearchBox } from './search-box';
import { CartIcon } from './cart-icon';
import { AccountMenu } from './account-menu';
import { PincodePopover } from './pincode-popover';
import { openBulkQuote } from './bulk-quote-sheet';

type CategoryTab = { slug: string; name: string; imageUrl?: string };

function DesktopCategoryStrip() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');
  const isProductDetail =
    pathname.startsWith('/products/') && pathname.split('/').filter(Boolean).length >= 2;
  const isProductsList = pathname === '/products';

  if (isProductDetail || isProductsList) return null;
  const [categories, setCategories] = useState<CategoryTab[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(
            data.map((c: CategoryTab) => ({
              slug: c.slug,
              name: c.name,
              imageUrl: c.imageUrl,
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isProductsPage = pathname === '/products';
  const isHome = pathname === '/';

  const items = [
    { key: 'all', href: '/', name: 'All', imageUrl: '', isActive: isHome },
    ...categories.map((c) => ({
      key: c.slug,
      href: `/products?category=${c.slug}`,
      name: c.name,
      imageUrl: c.imageUrl,
      isActive: isProductsPage && activeCategory === c.slug,
    })),
  ];

  if (loading) {
    return (
      <div className="hidden border-t border-border/30 bg-white md:block">
        <div className="mx-auto w-full max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-6 gap-2 py-3 lg:grid-cols-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="mx-auto flex w-full max-w-[5.5rem] flex-col items-center gap-1.5">
                <div className="h-12 w-12 animate-pulse rounded-full bg-secondary lg:h-14 lg:w-14" />
                <div className="h-2.5 w-12 animate-pulse rounded bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden border-t border-border/30 bg-white md:block">
      <div className="mx-auto w-full max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex items-start gap-5 overflow-x-auto py-3.5 scrollbar-none lg:gap-6">
          {items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="flex w-[4.75rem] shrink-0 flex-col items-center gap-1.5 lg:w-[5.25rem]"
            >
              {item.key === 'all' ? (
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-white lg:h-14 lg:w-14 ${
                    item.isActive ? 'border-primary' : 'border-border/50'
                  }`}
                >
                  <span className="text-xs font-bold text-primary lg:text-sm">All</span>
                </div>
              ) : (
                <div
                  className={`relative h-12 w-12 overflow-hidden rounded-full border-2 bg-white lg:h-14 lg:w-14 ${
                    item.isActive ? 'border-primary' : 'border-border/50'
                  }`}
                >
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-secondary text-sm font-bold text-primary">
                      {item.name[0]}
                    </div>
                  )}
                </div>
              )}
              <span
                className={`line-clamp-2 w-full text-center text-[10px] font-semibold leading-tight lg:text-[11px] ${
                  item.isActive ? 'text-primary' : 'text-foreground/80'
                }`}
              >
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

export function NavbarClient({
  className,
  initialPincode,
}: {
  className?: string;
  initialPincode?: string;
}) {
  const isDesktop = useIsDesktop();

  return (
    <nav
      className={`hidden bg-white backdrop-blur supports-[backdrop-filter]:bg-white/95 md:sticky md:top-0 md:z-40 md:block md:border-b md:border-border/30 md:shadow-sm ${className ?? ''}`}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 md:h-[72px] md:gap-5 md:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-4 lg:gap-5">
          <Link
            href="/"
            className="flex shrink-0 items-center"
            aria-label="Qrevix home"
          >
            <Image
              src="/Qrevix_logo.png"
              alt="Qrevix"
              width={140}
              height={56}
              priority
              className="h-7 w-auto lg:h-9"
            />
          </Link>

          {initialPincode && (
            <div className="hidden shrink-0 md:block">
              <PincodePopover initialPincode={initialPincode} variant="zepto-nav" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 px-1 md:px-2">
          <SearchBox
            className="relative mx-auto w-full max-w-3xl"
            formClassName="flex h-10 w-full items-stretch overflow-hidden rounded-full border border-border/40 bg-[#F3F4F6] shadow-sm focus-within:border-primary/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/20 md:h-11 lg:h-12"
            placeholder='Search "fresh fruits"'
            animatedQuoteTerms={[
              '"fresh vegetables"',
              '"fresh fruits"',
              '"dairy"',
              '"electronics"',
            ]}
          />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 md:gap-4 lg:gap-5">
          <button
            type="button"
            onClick={openBulkQuote}
            className="hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground/70 transition-colors hover:bg-secondary hover:text-primary xl:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" />
            Bulk Quote
          </button>
          {isDesktop && <AccountMenu labeled />}
          <CartIcon labeled />
        </div>
      </div>

      <Suspense fallback={null}>
        <DesktopCategoryStrip />
      </Suspense>
    </nav>
  );
}
