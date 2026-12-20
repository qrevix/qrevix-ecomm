'use client';

import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { Search, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { QrevixLockup } from './qrevix-logo';
import { openBulkQuote } from './bulk-quote-sheet';

const link =
  'inline-flex h-11 items-center rounded-full px-1 text-base font-semibold text-bone underline-offset-[6px] transition-colors hover:underline focus-visible:outline-none focus-visible:shadow-q-focus';
const iconBtn =
  'inline-flex h-12 w-12 items-center justify-center rounded-full text-bone transition-colors hover:bg-bone/10 focus-visible:outline-none focus-visible:shadow-q-focus';

/**
 * See-through navbar that sits on top of the home hero: links left, logo
 * centred, icons right. The regular header slides in once the hero scrolls away.
 */
export function HomeHeroNav() {
  const { itemCount } = useCart();
  const { isSignedIn } = useUser();

  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-4 md:px-16 md:py-6">
      <nav aria-label="Main" className="hidden flex-1 items-center gap-7 md:flex">
        <Link href="/products" className={link}>
          Shop
        </Link>
        <button type="button" onClick={openBulkQuote} className={link}>
          Bulk pricing
        </button>
        <Link href="/quotes" className={link}>
          Quotes
        </Link>
        <Link href="/orders" className={`${link} hidden lg:inline-flex`}>
          Orders
        </Link>
      </nav>

      <Link
        href="/"
        aria-label="Qrevix home"
        className="flex shrink-0 items-center rounded-xl focus-visible:outline-none focus-visible:shadow-q-focus"
      >
        <QrevixLockup tone="bone" />
      </Link>

      <div className="flex flex-1 items-center justify-end gap-1 md:gap-2">
        <Link href="/products" aria-label="Search products" className={iconBtn}>
          <Search className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </Link>
        <Link
          href={isSignedIn ? '/profile' : '/sign-in'}
          aria-label={isSignedIn ? 'Your account' : 'Sign in'}
          className={`${iconBtn} hidden md:inline-flex`}
        >
          <User className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </Link>
        <Link
          href="/cart"
          prefetch
          aria-label={`Cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-bone text-ink-900 transition-colors hover:bg-white focus-visible:outline-none focus-visible:shadow-q-focus"
        >
          <ShoppingBag className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-turmeric-500 px-1 text-[11px] font-bold tabular-nums text-turmeric-ink">
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
