'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart-context';

/** Floating "your bag" bar on phones, above the bottom bar. */
export function MobileCartBar() {
  const { itemCount, totalPrice } = useCart();
  const pathname = usePathname();

  if (itemCount === 0) return null;
  if (pathname === '/cart' || pathname.startsWith('/checkout')) return null;

  return (
    <div className="fixed inset-x-4 bottom-[calc(72px+14px+env(safe-area-inset-bottom))] z-40 [font-family:var(--font-grandstander),sans-serif] md:hidden print:hidden">
      <Link
        href="/cart"
        className="flex min-h-[64px] items-center gap-3 rounded-full border-[3px] border-[#14110F] bg-[#14110F] py-1.5 pl-5 pr-1.5 text-[#FFF8EA] no-underline shadow-[4px_4px_0_#14110F] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#14110F]"
      >
        <span className="flex min-w-0 flex-1 flex-col leading-tight tabular-nums">
          <span className="text-[18px] font-bold">₹{totalPrice.toLocaleString('en-IN')}</span>
          <span className="text-[16px] font-semibold">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </span>
        <span className="inline-flex h-12 flex-none items-center rounded-full border-[3px] border-[#14110F] bg-[#FFC21A] px-5 text-[17px] font-bold uppercase tracking-[0.03em] text-[#14110F]">
          See your bag
        </span>
      </Link>
    </div>
  );
}
