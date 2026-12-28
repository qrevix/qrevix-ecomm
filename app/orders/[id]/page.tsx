'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { PfBillRow, PfLinkButton, pluralUnit } from '@/components/storefront/playful/ui';
import { Zoom, BoxMascot } from '@/components/storefront/playful/mascots';
import {
  OrdersCrumb,
  OrdersMessageCard,
  OrderThumb,
  money,
  orderStatusInfo,
} from '@/components/storefront/playful/orders-shared';
import { ReorderButton } from '@/components/storefront/reorder-button';
import type { EcommOrder } from '@/lib/types';

type Status = EcommOrder['status'];

/** Headline and one line of text for each status the shop sets on an order. */
const HEADLINES: Record<Status, { title: string; sub: string }> = {
  pending: { title: 'Order placed!', sub: 'We got your order. We will pack it soon.' },
  processing: { title: 'Packing now!', sub: 'We are packing your order.' },
  shipped: { title: 'On the way!', sub: 'Your order left our store.' },
  completed: { title: 'Delivered!', sub: 'Your order reached you.' },
  cancelled: { title: 'Order cancelled.', sub: 'This order was cancelled. Nothing will be delivered.' },
};

/** Tracker steps, in the order the statuses happen. */
const STEPS: { status: Status; label: string }[] = [
  { status: 'pending', label: 'Order placed' },
  { status: 'processing', label: 'Packing' },
  { status: 'shipped', label: 'On the way' },
  { status: 'completed', label: 'Delivered' },
];

type StepState = 'done' | 'now' | 'next' | 'cancelled';

function stepStates(status: Status): StepState[] {
  const at = STEPS.findIndex((s) => s.status === status);
  return STEPS.map((_, i) => {
    // The order exists, so "Order placed" is always done. "Delivered" is done once reached.
    if (i === 0 || i < at || (i === at && status === 'completed')) return 'done';
    if (i === at) return 'now';
    return 'next';
  });
}

const STEP_WORDS: Record<StepState, string> = { done: 'Done', now: 'Now', next: 'Next', cancelled: '' };

function StepDot({ state }: { state: StepState }) {
  const bg = state === 'done' ? '#0D5E5B' : state === 'now' ? '#F5E6C4' : '#FFFFFF';
  return (
    <span
      aria-hidden="true"
      className={`box-border flex h-[52px] w-[52px] items-center justify-center rounded-full border-[3px] border-[#052624] ${state === 'cancelled' ? 'border-dashed' : ''}`}
      style={{ background: bg }}
    >
      {state === 'done' && (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFF6E2" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
      {state === 'now' && <span className="h-3.5 w-3.5 rounded-full bg-[#052624]" />}
      {state === 'cancelled' && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#052624" strokeWidth="3.5" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      )}
    </span>
  );
}

function placedAt(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';
  const [order, setOrder] = useState<EcommOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.id) setOrder(data);
        else setError(data.error || 'Order not found');
      })
      .catch(() => setError('Failed to load order'))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <PlayfulShell>
        <PageBand
          bg="#0D5E5B"
          kicker="Your order"
          title="One moment."
          sub="We are finding your order."
          art={<Zoom width={200} />}
          crumb={<OrdersCrumb links={[{ href: '/orders', label: 'My orders' }]} here="Order" />}
        />
        <PageBody>
          <div className="flex flex-col gap-10" role="status" aria-label="Loading your order">
            <div className="pf-card h-[150px] animate-pulse bg-[#E6EBE1] motion-reduce:animate-none" />
            <div className="flex flex-wrap gap-x-12 gap-y-10">
              <div className="pf-card h-[280px] flex-[1_1_320px] animate-pulse bg-[#E6EBE1] motion-reduce:animate-none" />
              <div className="pf-card h-[280px] flex-[1_1_280px] animate-pulse bg-[#E6EBE1] motion-reduce:animate-none md:max-w-[440px]" />
            </div>
          </div>
        </PageBody>
      </PlayfulShell>
    );
  }

  if (error || !order) {
    return (
      <PlayfulShell>
        <PageBand
          bg="#0D5E5B"
          kicker="Your order"
          title="Order not found."
          sub="We could not find this order."
          art={<BoxMascot width={170} move="tilt" />}
          crumb={<OrdersCrumb links={[{ href: '/orders', label: 'My orders' }]} here="Order" />}
        />
        <PageBody>
          <OrdersMessageCard
            title="We could not show this order"
            actions={
              <PfLinkButton href="/orders" arrow>
                See all orders
              </PfLinkButton>
            }
          >
            {error === 'Unauthorized'
              ? 'Please sign in to see this order.'
              : error === 'Forbidden'
                ? 'This order belongs to another account.'
                : error === 'Failed to load order' || error === 'Failed to fetch order'
                  ? 'Something went wrong. Please try again in a little while.'
                  : 'Check the link, or find the order in your list.'}
          </OrdersMessageCard>
        </PageBody>
      </PlayfulShell>
    );
  }

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const breakdown = order.taxBreakdown;
  const isGst = !!order.gstin && !!breakdown;
  const cancelled = order.status === 'cancelled';
  const headline = HEADLINES[order.status] ?? { title: orderStatusInfo(order.status).label, sub: '' };
  const states = stepStates(order.status);
  const canTrack = order.status === 'shipped' && !!order.trackingUrl;
  const placed = placedAt(order.createdAt);
  const address = order.shippingAddress;
  const hasAddress = !!address && [address.name, address.address, address.city, address.phone].some(Boolean);

  return (
    <PlayfulShell>
      <PageBand
        bg="#0D5E5B"
        kicker={`Order ${order.orderNumber}`}
        title={headline.title}
        sub={headline.sub}
        art={cancelled ? <BoxMascot width={170} move="tilt" /> : <Zoom width={200} />}
        crumb={<OrdersCrumb links={[{ href: '/orders', label: 'My orders' }]} here={order.orderNumber} />}
      />
      <PageBody>
        <div className="flex flex-col gap-10">
          {isSuccess && (
            <div role="status" className="pf-card flex items-center gap-4 bg-[#E0F0EC] px-5 py-5 md:px-7">
              <StepDot state="done" />
              <div className="min-w-0">
                <p className="pf-h text-[22px] md:text-[26px]">Thank you! We got your order.</p>
                <p className="m-0 mt-1 text-[18px] font-semibold leading-[26px]">We will tell you when it is on the way.</p>
              </div>
            </div>
          )}

          {/* Tracker */}
          <div className="pf-card px-5 py-7 md:px-8">
            <h2 className="sr-only">Where your order is</h2>
            {cancelled ? (
              <ol className="m-0 flex list-none flex-wrap gap-x-5 gap-y-6 p-0">
                <li className="flex flex-[1_1_160px] flex-col items-start gap-2.5">
                  <StepDot state="done" />
                  <span className="pf-h text-[22px] leading-[1.1]">Order placed</span>
                  {placed && <span className="text-[17px] font-semibold leading-6">{placed}</span>}
                </li>
                <li className="flex flex-[1_1_160px] flex-col items-start gap-2.5" aria-current="step">
                  <StepDot state="cancelled" />
                  <span className="pf-h text-[22px] leading-[1.1] text-[#052624]">Cancelled</span>
                  <span className="text-[17px] font-semibold leading-6">This order will not be delivered.</span>
                </li>
              </ol>
            ) : (
              <ol className="m-0 flex list-none flex-wrap gap-x-5 gap-y-6 p-0">
                {STEPS.map((step, i) => (
                  <li
                    key={step.status}
                    className="flex flex-[1_1_160px] flex-col items-start gap-2.5"
                    aria-current={states[i] === 'now' ? 'step' : undefined}
                  >
                    <StepDot state={states[i]} />
                    <span className="pf-h text-[22px] leading-[1.1]">{step.label}</span>
                    <span className="text-[17px] font-semibold leading-6">
                      {i === 0 && placed ? placed : STEP_WORDS[states[i]]}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {canTrack && (
              <div className="mt-6 border-t-2 border-[#D3DDD5] pt-5">
                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="pf-button pf-button-cream pf-button-sm">
                  Track it
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
            {/* Items */}
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2 md:flex-[1_1_560px]">
              <h2 className="pf-h text-[clamp(28px,3vw,40px)]">What you ordered</h2>
              <ul className="m-0 mt-3 list-none border-t-[3px] border-[#052624] p-0">
                {order.items.map((item, idx) => {
                  const details = [
                    item.selectedColor,
                    item.selectedSize,
                    `${item.quantity}${item.unit ? ` ${pluralUnit(item.unit, item.quantity)}` : ''}`,
                    item.unit ? `${money(item.price)} a ${item.unit}` : `${money(item.price)} each`,
                  ].filter(Boolean);
                  return (
                    <li key={item.id ?? idx} className="flex flex-wrap items-center gap-x-[18px] gap-y-3.5 border-b-2 border-[#D3DDD5] py-[18px]">
                      <OrderThumb src={item.image} size={80} />
                      <span className="flex min-w-0 flex-[1_1_160px] flex-col gap-1">
                        <span className="pf-h break-words text-[21px] leading-[1.1]">{item.productName}</span>
                        <span className="text-[18px] font-semibold">{details.join(' · ')}</span>
                      </span>
                      <span className="text-[21px] font-bold">{money(item.price * item.quantity)}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex flex-wrap gap-x-[18px] gap-y-3.5">
                <ReorderButton items={order.items} variant="primary" arrow />
                <Link href={`/orders/${order.id}/invoice`} target="_blank" className="pf-button pf-button-white">
                  {isGst ? 'Get GST bill' : 'Get bill'}
                  <span className="sr-only"> (opens in a new tab)</span>
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-[18px]">
                <Link href="/products" className="pf-link inline-flex min-h-[44px] items-center">
                  Keep shopping
                </Link>
                <Link href="/orders" className="pf-link inline-flex min-h-[44px] items-center">
                  See all orders
                </Link>
              </div>
            </div>

            <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-7 md:max-w-[440px]">
              {/* Bill */}
              <div className="pf-card flex flex-col gap-3.5 bg-[#FFF6E2] p-5 md:p-[26px]">
                <h2 className="pf-h text-[26px]">Your bill</h2>
                <PfBillRow label={isGst ? 'Items total (before GST)' : 'Items total'} value={money(subtotal)} />
                {isGst && breakdown && (
                  <>
                    {breakdown.isInterState ? (
                      <PfBillRow label="IGST" value={money(breakdown.igst)} />
                    ) : (
                      <>
                        <PfBillRow label="CGST" value={money(breakdown.cgst)} />
                        <PfBillRow label="SGST" value={money(breakdown.sgst)} />
                      </>
                    )}
                  </>
                )}
                <div className="border-t-[3px] border-[#052624] pt-3.5">
                  <PfBillRow big label="Total" value={money(order.total)} />
                </div>
                {isGst && breakdown && (
                  <p className="m-0 text-[16px] font-semibold leading-6 text-[#3A5654]">
                    GST {breakdown.rate.toFixed(2)}% ·{' '}
                    {breakdown.isInterState
                      ? `between states (${breakdown.sellerState} to ${breakdown.buyerState || '?'})`
                      : `within the state (${breakdown.sellerState})`}
                  </p>
                )}
              </div>

              {/* GST details */}
              {isGst && (
                <div className="pf-card flex flex-col gap-3 p-5 md:p-[26px]">
                  <h2 className="pf-h text-[26px]">GST bill details</h2>
                  <dl className="m-0 flex flex-col gap-2.5 text-[19px] font-semibold leading-[1.3]">
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt>Business name</dt>
                      <dd className="m-0 break-words text-right font-bold">{order.businessName || 'Not given'}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt>GST number</dt>
                      <dd className="m-0 break-all text-right font-bold">{order.gstin}</dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* Address */}
              {address && hasAddress && (
                <div className="pf-card flex flex-col gap-2.5 p-5 md:-rotate-[0.5deg] md:p-[26px]">
                  <h2 className="pf-h text-[26px]">{cancelled ? 'Delivery address' : order.status === 'completed' ? 'Delivered to' : 'Delivering to'}</h2>
                  <address className="break-words text-[19px] font-semibold not-italic leading-7">
                    {address.name && <span className="block font-bold">{address.name}</span>}
                    {address.address && <span className="block">{address.address}</span>}
                    {(address.city || address.state || address.zipCode) && (
                      <span className="block">
                        {[address.city, address.state].filter(Boolean).join(', ')} {address.zipCode}
                      </span>
                    )}
                    {address.country && <span className="block">{address.country}</span>}
                    {address.phone && <span className="block">{address.phone}</span>}
                    {address.email && <span className="block break-all">{address.email}</span>}
                  </address>
                </div>
              )}
            </aside>
          </div>
        </div>
      </PageBody>
    </PlayfulShell>
  );
}
