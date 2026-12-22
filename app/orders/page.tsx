'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { PfLinkButton } from '@/components/storefront/playful/ui';
import { Zoom, BoxMascot } from '@/components/storefront/playful/mascots';
import {
  OrdersCrumb,
  OrdersListSkeleton,
  OrdersMessageCard,
  OrdersTabs,
  OrderThumb,
  itemsLine,
  money,
  orderStatusInfo,
  shortDate,
} from '@/components/storefront/playful/orders-shared';
import { ReorderButton } from '@/components/storefront/reorder-button';
import type { EcommOrder } from '@/lib/types';

export default function OrdersPage() {
  const { isLoaded, isSignedIn } = useUser();
  const [orders, setOrders] = useState<EcommOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
        else setError(data.error || 'Failed to load orders');
      })
      .catch(() => setError('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [isLoaded, isSignedIn]);

  // Signed-out visitors never fetch, so only wait on the fetch when signed in.
  const waiting = !isLoaded || (isSignedIn && loading);
  const signedOut = isLoaded && !isSignedIn;

  return (
    <PlayfulShell>
      <PageBand
        bg="#FF6B1A"
        kicker="My orders"
        title="Your orders."
        sub="See where your boxes are, or order the same again."
        art={<Zoom width={250} />}
        crumb={<OrdersCrumb links={[{ href: '/profile', label: 'Account' }]} here="My orders" />}
      />
      <PageBody>
        {signedOut ? (
          <OrdersMessageCard
            title="Sign in to see your orders"
            actions={
              <PfLinkButton href="/sign-in" arrow>
                Sign in
              </PfLinkButton>
            }
          >
            Your orders are kept safe in your account.
          </OrdersMessageCard>
        ) : (
          <>
            <OrdersTabs current="orders" orderCount={waiting || error ? undefined : orders.length} />

            {waiting ? (
              <OrdersListSkeleton />
            ) : (
              <>
                {error && (
                  <div role="alert" className="mb-6 rounded-xl border-[3px] border-[#B3261E] bg-[#FFE3DE] px-5 py-4 text-[18px] font-bold text-[#B3261E]">
                    We could not load your orders. Please try again in a little while.
                    <span className="sr-only"> {error}</span>
                  </div>
                )}

                {orders.length === 0 ? (
                  !error && (
                    <OrdersMessageCard
                      title="No orders yet"
                      art={<BoxMascot width={120} move="tilt" />}
                      actions={
                        <PfLinkButton href="/products" arrow>
                          Start shopping
                        </PfLinkButton>
                      }
                    >
                      When you place an order, it will show up here.
                    </OrdersMessageCard>
                  )
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-6 p-0">
                    {orders.map((order) => {
                      const status = orderStatusInfo(order.status);
                      const canTrack = order.status === 'shipped' && !!order.trackingUrl;
                      return (
                        <li key={order.id}>
                          <article className="pf-card flex flex-wrap items-center gap-x-6 gap-y-4 px-5 py-[22px] md:px-6">
                            <OrderThumb src={order.items[0]?.image} size={88} />
                            <div className="flex min-w-0 flex-[1_1_170px] flex-col gap-1.5 md:flex-[1_1_260px]">
                              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
                                <h2 className="pf-h min-w-0 break-words text-[22px] leading-none md:text-[24px]">
                                  <Link href={`/orders/${order.id}`} className="text-[#14110F] no-underline hover:underline">
                                    Order {order.orderNumber}
                                  </Link>
                                </h2>
                                <span className="pf-chip" style={{ background: status.bg }}>
                                  {status.label}
                                </span>
                              </div>
                              <span className="text-[18px] font-semibold leading-[26px]">{itemsLine(order.items)}</span>
                              <span className="text-[17px] font-semibold text-[#4A453B]">Ordered {shortDate(order.createdAt)}</span>
                            </div>
                            <span className="text-[24px] font-bold">{money(order.total)}</span>
                            <div className="flex flex-wrap gap-2.5">
                              {canTrack && (
                                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="pf-button pf-button-white pf-button-sm">
                                  Track it
                                  <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                              )}
                              <PfLinkButton href={`/orders/${order.id}`} tone="white" size="sm">
                                See order
                                <span className="sr-only"> {order.orderNumber}</span>
                              </PfLinkButton>
                              <ReorderButton items={order.items} variant="primary" size="sm" />
                            </div>
                          </article>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </>
        )}
      </PageBody>
    </PlayfulShell>
  );
}
