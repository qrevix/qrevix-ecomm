'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useCart } from '@/lib/cart-context';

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

export function CartIcon({ labeled = false }: { labeled?: boolean }) {
  const { items, itemCount, totalPrice } = useCart();
  const isDesktop = useIsDesktop();
  const last3 = items.slice(-3).reverse();

  const pill = labeled && isDesktop;

  const link = pill ? (
    <Link
      href="/cart"
      prefetch
      aria-label={`Cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      className="flex h-12 items-center gap-2.5 rounded-full bg-ink-900 pl-3.5 pr-[18px] text-bone shadow-q-lg transition-colors hover:bg-ink-600 focus-visible:outline-none focus-visible:shadow-q-focus"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {itemCount > 0 ? (
        <span className="flex flex-col leading-[1.1]">
          <span className="text-sm font-bold tabular-nums">
            {itemCount > 99 ? '99+' : itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
          <span className="text-xs tabular-nums opacity-75">
            ₹{totalPrice.toLocaleString('en-IN')}
          </span>
        </span>
      ) : (
        <span className="text-sm font-semibold">Cart</span>
      )}
    </Link>
  ) : (
    <Link
      href="/cart"
      prefetch
      aria-label={`Cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-ink-50 focus-visible:outline-none focus-visible:shadow-q-focus"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {itemCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-turmeric-500 px-1 text-[10px] font-bold text-turmeric-ink tabular-nums"
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </Link>
  );

  if (itemCount === 0 || !isDesktop) {
    return link;
  }

  return (
    <HoverCard openDelay={120} closeDelay={120}>
      <HoverCardTrigger asChild>{link}</HoverCardTrigger>
      <HoverCardContent align="end" className="w-80 p-0">
        <div className="border-b border-border px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            In your cart
          </p>
          <p className="qx-price text-xl">
            ₹{totalPrice.toLocaleString('en-IN')}
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </p>
        </div>
        <ul className="max-h-72 divide-y divide-border overflow-auto">
          {last3.map((item) => (
            <li key={item.productId} className="flex items-center gap-3 px-4 py-2.5">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-secondary">
                {item.image && (
                  <Image
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.productName}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {items.length > 3 && (
          <p className="px-4 py-2 text-center text-xs text-muted-foreground">
            +{items.length - 3} more in cart
          </p>
        )}
        <div className="border-t border-border p-3">
          <Link href="/cart" className="qx-cta h-11 w-full text-sm">
            View cart and checkout
          </Link>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
