'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { FileText, ReceiptText } from 'lucide-react';
import { QrevixLockup } from './qrevix-logo';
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

  if (isProductDetail || isProductsList) return null;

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

  const pill =
    'inline-flex h-9 shrink-0 items-center rounded-full px-4 text-[13px] transition-colors focus-visible:outline-none focus-visible:shadow-q-focus';

  return (
    <div className="hidden bg-white md:block">
      <div className="mx-auto w-full max-w-[1280px] px-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-secondary" />
              ))
            : items.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={item.isActive ? 'page' : undefined}
                  className={
                    item.isActive
                      ? `${pill} bg-ink-900 font-semibold text-bone`
                      : `${pill} border border-input font-medium text-foreground hover:bg-ink-50`
                  }
                >
                  {item.key === 'all' ? 'All products' : item.name}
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
      className={`hidden bg-white md:sticky md:top-0 md:z-40 md:block md:shadow-[0_1px_0_hsl(var(--border))] ${className ?? ''}`}
    >
      <div className="mx-auto flex w-full max-w-[1280px] items-center gap-5 px-6 py-4">
        <div className="flex shrink-0 items-center gap-5">
          <Link
            href="/"
            className="flex shrink-0 items-center rounded-xl focus-visible:outline-none focus-visible:shadow-q-focus"
            aria-label="Qrevix home"
          >
            <QrevixLockup />
          </Link>

          {initialPincode && (
            <div className="hidden shrink-0 md:block">
              <PincodePopover initialPincode={initialPincode} variant="store-nav" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <SearchBox
            className="relative w-full"
            formClassName="flex h-12 w-full items-stretch overflow-hidden rounded-[14px] bg-white shadow-q-md focus-within:shadow-q-focus"
            placeholder="Search products"
            animatedQuoteTerms={['"best sellers"', '"bulk boxes"', '"new arrivals"', '"today\'s deals"']}
          />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={openBulkQuote}
            className="hidden h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-ink-50 focus-visible:outline-none focus-visible:shadow-q-focus xl:inline-flex"
          >
            <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
            Bulk quote
          </button>
          <Link
            href="/orders"
            className="hidden h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-ink-50 focus-visible:outline-none focus-visible:shadow-q-focus lg:inline-flex"
          >
            <ReceiptText className="h-[18px] w-[18px]" aria-hidden="true" />
            Orders
          </Link>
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
