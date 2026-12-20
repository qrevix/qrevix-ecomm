'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

export function MobileCartBar() {
  const { itemCount, totalPrice } = useCart();
  const pathname = usePathname();

  if (itemCount === 0) return null;
  if (pathname === '/cart' || pathname.startsWith('/checkout')) return null;

  return (
    <div className="fixed inset-x-4 bottom-[calc(72px+12px+env(safe-area-inset-bottom))] z-40 md:hidden">
      <Link
        href="/cart"
        className="flex h-14 items-center gap-3 rounded-full bg-ink-900 py-1.5 pl-[18px] pr-1.5 text-bone shadow-q-lg focus-visible:outline-none focus-visible:shadow-q-focus"
      >
        <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="flex flex-1 flex-col leading-[1.15]">
          <span className="text-sm font-bold tabular-nums">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
          <span className="text-xs tabular-nums opacity-75">
            ₹{totalPrice.toLocaleString('en-IN')}
          </span>
        </span>
        <span className="inline-flex h-11 items-center gap-1 rounded-full bg-turmeric-500 px-5 text-[15px] font-semibold text-turmeric-ink">
          View cart
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}
