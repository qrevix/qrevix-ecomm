'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

export function MobileCartBar() {
  const { itemCount, totalPrice } = useCart();
  const pathname = usePathname();

  if (itemCount === 0) return null;
  if (pathname === '/cart' || pathname.startsWith('/checkout')) return null;

  return (
    <div className="fixed inset-x-0 bottom-14 z-40 border-t border-primary/20 bg-white/95 px-3 py-1.5 shadow-[0_-4px_16px_rgba(49,134,22,0.12)] backdrop-blur md:hidden">
      <Link
        href="/cart"
        className="flex h-10 items-center justify-between rounded-lg bg-primary px-3 text-primary-foreground"
      >
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <ShoppingCart className="h-3.5 w-3.5" />
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · ₹
          {totalPrice.toLocaleString('en-IN')}
        </span>
        <span className="flex items-center gap-1 text-xs font-semibold">
          View Cart
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
