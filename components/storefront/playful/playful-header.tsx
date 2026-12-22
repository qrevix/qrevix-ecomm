'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart-context';

const INK = '#14110F';

const NAV = [
  { href: '/products', label: 'Shop' },
  { href: '/quotes/new', label: 'Bulk price' },
  { href: '/orders', label: 'My orders' },
];

/** Floating pill header of the playful home page. */
export function PlayfulHeader() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-4 z-30 h-0">
      <div className="mx-auto box-border max-w-[1380px] px-3 md:px-6">
        <div
          className="flex items-center justify-between gap-x-4 gap-y-2 rounded-full border-[3px] border-[#14110F] bg-[#FFF8EA] py-2 pl-4 pr-2.5 md:pl-[26px]"
          style={{ boxShadow: `0 5px 0 ${INK}` }}
        >
          <Link href="/" aria-label="Qrevix home" className="flex min-h-[48px] items-center gap-2.5 text-[#14110F] no-underline">
            <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
              <g fill={INK}>
                <circle cx="29" cy="18" r="3.2" />
                <circle cx="25.8" cy="10.2" r="3.2" />
                <circle cx="18" cy="7" r="3.2" />
                <circle cx="10.2" cy="10.2" r="3.2" />
                <circle cx="7" cy="18" r="3.2" />
                <circle cx="10.2" cy="25.8" r="3.2" />
                <circle cx="18" cy="29" r="3.2" />
              </g>
              <line x1="24" y1="24" x2="30.5" y2="30.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="33.5" cy="33.5" r="4" fill="#E3A82B" />
            </svg>
            <span
              className="text-[26px] font-bold leading-[26px] tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-sora), sans-serif' }}
            >
              qrevix
            </span>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1">
            {/* The phone already has the bottom tab bar, so these show from tablet up. */}
            <div className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="pf-nav uppercase">
                  {n.label}
                </Link>
              ))}
            </div>
            <Link
              href="/cart"
              className="ml-2 flex h-12 items-center whitespace-nowrap gap-2 rounded-full border-[3px] border-[#14110F] px-4 text-[17px] font-bold uppercase tracking-[0.02em] text-[#14110F] no-underline md:px-5"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={INK} aria-hidden="true">
                <path d="M5 8h14l-1.2 12H6.2z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke={INK} strokeWidth="2" />
              </svg>
              Bag ({itemCount})
            </Link>
            <Link
              href="/profile"
              aria-label="Your account"
              className="box-border flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#14110F] text-[#14110F]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
