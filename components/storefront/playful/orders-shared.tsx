'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useUser } from '@clerk/nextjs';
import type { EcommOrder, OrderItem } from '@/lib/types';
import { pluralUnit } from './ui';

type OrderStatus = EcommOrder['status'];

type StatusLook = { label: string; bg: string; fg?: string; dashed?: boolean };

/** Plain words and chip colour for each order status the shop sets. */
export const ORDER_STATUS: Record<OrderStatus, StatusLook> = {
  pending: { label: 'Order placed', bg: '#FFFFFF' },
  processing: { label: 'Packing', bg: '#FFC21A' },
  shipped: { label: 'On the way', bg: '#B4D8D1' },
  completed: { label: 'Delivered', bg: '#0D5E5B', fg: '#FFF6E2' },
  cancelled: { label: 'Cancelled', bg: '#FFFFFF', dashed: true },
};

export function orderStatusInfo(status: string): StatusLook {
  return ORDER_STATUS[status as OrderStatus] ?? { label: status, bg: '#FFFFFF' };
}

/** The chip for an order's status. Cancelled has a dashed outline, as there is no red. */
export function OrderStatusChip({ status }: { status: string }) {
  const s = orderStatusInfo(status);
  return (
    <span className="pf-chip" style={{ background: s.bg, color: s.fg, borderStyle: s.dashed ? 'dashed' : undefined }}>
      {s.label}
    </span>
  );
}

/** Rupees with paise kept when there are any. */
export function money(n: number) {
  return `₹${(Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function shortDate(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "2 boxes Green Tender Coconut, 4 boxes Dry Coconut +1 more" */
export function itemsLine(items: Pick<OrderItem, 'productName' | 'quantity' | 'unit'>[]) {
  if (items.length === 0) return 'No items';
  const shown = items
    .slice(0, 2)
    .map((i) => `${i.quantity}${i.unit ? ` ${pluralUnit(i.unit, i.quantity)}` : ' x'} ${i.productName}`)
    .join(', ');
  return items.length > 2 ? `${shown} +${items.length - 2} more` : shown;
}

/**
 * The two pill tabs shared by /orders and /quotes. They are links, the
 * current page is marked with aria-current. Pass the count you already
 * have; the other one is looked up when the visitor is signed in.
 */
export function OrdersTabs({
  current,
  orderCount,
  requestCount,
}: {
  current: 'orders' | 'requests';
  orderCount?: number;
  requestCount?: number;
}) {
  const { isLoaded, isSignedIn } = useUser();
  const [otherCount, setOtherCount] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let alive = true;
    fetch(current === 'orders' ? '/api/quotes' : '/api/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive && Array.isArray(data)) setOtherCount(data.length);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isLoaded, isSignedIn, current]);

  const orders = current === 'orders' ? orderCount : orderCount ?? otherCount;
  const requests = current === 'requests' ? requestCount : requestCount ?? otherCount;
  const withCount = (label: string, n?: number) => (n === undefined ? label : `${label} (${n})`);

  return (
    <nav aria-label="Orders and bulk price requests" className="mb-9 flex flex-wrap gap-x-3.5 gap-y-3">
      <Link href="/orders" className="pf-tab max-sm:px-5 max-sm:text-[18px]" aria-current={current === 'orders' ? 'page' : undefined}>
        {withCount('Orders', orders)}
      </Link>
      <Link href="/quotes" className="pf-tab max-sm:px-5 max-sm:text-[18px]" aria-current={current === 'requests' ? 'page' : undefined}>
        {withCount('Bulk price requests', requests)}
      </Link>
    </nav>
  );
}

/** "Account / My orders" line above the page headline. */
export function OrdersCrumb({ here, links = [] }: { here: string; links?: { href: string; label: string }[] }) {
  return (
    <nav aria-label="You are here" className="text-[17px] font-bold uppercase tracking-[0.04em]">
      {links.map((l) => (
        <span key={l.href}>
          <Link href={l.href} className="pf-link inline-flex min-h-[44px] items-center">
            {l.label}
          </Link>
          <span aria-hidden="true">&nbsp;/&nbsp;</span>
        </span>
      ))}
      <span aria-current="page" className="break-all">
        {here}
      </span>
    </nav>
  );
}

/** Grey blocks shown while a list is loading. */
export function OrdersListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="pf-card flex flex-wrap items-center gap-x-6 gap-y-4 px-5 py-[22px] md:px-6">
          <div className="h-[88px] w-[88px] flex-none animate-pulse rounded-xl bg-[#E6EBE1] motion-reduce:animate-none" />
          <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-3">
            <div className="h-6 w-2/3 animate-pulse rounded bg-[#E6EBE1] motion-reduce:animate-none" />
            <div className="h-4 w-full animate-pulse rounded bg-[#E6EBE1] motion-reduce:animate-none" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#E6EBE1] motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Centered card for empty, signed-out and not-found states. */
export function OrdersMessageCard({
  title,
  children,
  actions,
  art,
}: {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  art?: ReactNode;
}) {
  return (
    <div className="pf-card mx-auto flex max-w-[720px] flex-col items-center gap-4 bg-[#FFF6E2] px-5 py-10 text-center md:px-10 md:py-12">
      {art}
      <h2 className="pf-h text-[26px] md:text-[34px]">{title}</h2>
      {children && <p className="m-0 max-w-[520px] text-[19px] font-semibold leading-7">{children}</p>}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-3">{actions}</div>}
    </div>
  );
}

/** Square picture of an ordered thing, or a plain box when there is none. */
export function OrderThumb({ src, size }: { src?: string; size: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} loading="lazy" className="pf-thumb" style={{ width: size, height: size }} />;
  }
  return (
    <span className="pf-thumb flex items-center justify-center" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#052624" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8l9-5 9 5v8l-9 5-9-5V8z" />
        <path d="M3 8l9 5 9-5M12 13v8" />
      </svg>
    </span>
  );
}
