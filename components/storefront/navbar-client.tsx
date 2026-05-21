'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Leaf, FileText, Menu, ShoppingCart } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { SearchBox } from './search-box';
import { CartIcon } from './cart-icon';
import { AccountMenu } from './account-menu';
import { PincodePopover } from './pincode-popover';
import { openBulkQuote } from './bulk-quote-sheet';
import { useCart } from '@/lib/cart-context';
import {
  PINCODE_COOKIE,
  DEFAULT_PINCODE,
  isValidPincode,
} from '@/lib/pincode';

const MOBILE_LINKS = [
  { href: '/products', label: 'All products' },
  { href: '/products?featured=true', label: 'Featured' },
  { href: '/products?category=vegetables', label: 'Vegetables' },
  { href: '/products?category=fruits', label: 'Fruits' },
  { href: '/products?category=dairy', label: 'Dairy' },
  { href: '/products?category=cakes-bakery', label: 'Cakes & Bakery' },
  { href: '/products?category=electronics', label: 'Electronics' },
  { href: '/orders', label: 'My Orders' },
];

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

function readPincodeCookie(): string {
  if (typeof document === 'undefined') return DEFAULT_PINCODE;
  const m = document.cookie.match(
    new RegExp(`(?:^|; )${PINCODE_COOKIE}=([^;]+)`)
  );
  const v = m?.[1];
  return v && isValidPincode(v) ? v : DEFAULT_PINCODE;
}

export function NavbarClient({ initialPincode }: { initialPincode?: string }) {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const isDesktop = useIsDesktop();
  const [pincode, setPincode] = useState(initialPincode ?? DEFAULT_PINCODE);

  // On the client, prefer the cookie value (more current than any prop
  // passed from a server shell that rendered earlier).
  useEffect(() => {
    if (initialPincode) {
      setPincode(initialPincode);
      return;
    }
    setPincode(readPincodeCookie());
  }, [initialPincode]);

  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="Qrevix home"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <Leaf className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="hidden font-display text-xl font-bold tracking-tight sm:inline">
            Qrev<span className="text-primary">ix</span>
          </span>
        </Link>

        {/* Search (desktop) */}
        <div className="hidden flex-1 md:block">
          <SearchBox />
        </div>

        {/* Compact pincode trigger on mobile */}
        <div className="md:hidden">
          <PincodePopover initialPincode={pincode} variant="compact" />
        </div>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <button
            type="button"
            onClick={openBulkQuote}
            className="hidden items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-foreground/80 transition-colors hover:bg-secondary lg:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" />
            Bulk Quote
          </button>
          {isDesktop && <AccountMenu />}
          <CartIcon />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:max-w-sm">
              <div className="flex flex-col gap-1 py-6">
                <div className="mb-3">
                  <SearchBox />
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <PincodePopover
                    initialPincode={pincode}
                    variant="compact"
                  />
                </div>
                {MOBILE_LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-2 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                  >
                    {l.label}
                  </Link>
                ))}
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="mt-2 flex items-center justify-between rounded-md bg-secondary px-3 py-2 text-sm font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    Cart
                  </span>
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground tabular-nums">
                    {itemCount}
                  </span>
                </Link>
                {open && !isDesktop && (
                  <div className="mt-2 border-t border-border pt-3">
                    <AccountMenu />
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
