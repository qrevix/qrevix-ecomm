'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { PfLinkButton } from '@/components/storefront/playful/ui';
import { Bachat } from '@/components/storefront/playful/mascots';
import {
  OrdersCrumb,
  OrdersListSkeleton,
  OrdersMessageCard,
  OrdersTabs,
  itemsLine,
  money,
  shortDate,
} from '@/components/storefront/playful/orders-shared';

type QuoteItem = {
  productId?: string;
  productName: string;
  quantity: number;
  price: number;
  unit?: string;
};

type Quote = {
  id: string;
  customerName: string;
  businessName?: string;
  items: QuoteItem[];
  cartTotal: number;
  expectedFrequency?: string;
  status: 'new' | 'responded' | 'closed';
  createdAt?: string;
};

const STATUS_CONFIG: Record<Quote['status'], { label: string; bg: string }> = {
  new: { label: 'Waiting', bg: '#FFFFFF' },
  responded: { label: 'Price ready', bg: '#FFC21A' },
  closed: { label: 'Closed', bg: '#CDEFB9' },
};

const FREQUENCY_LABELS: Record<string, string> = {
  'one-time': 'Just once',
  weekly: 'Every week',
  fortnightly: 'Every two weeks',
  monthly: 'Every month',
  other: 'Other',
};

export default function MyQuotesPage() {
  const { isLoaded, isSignedIn } = useUser();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    fetch('/api/quotes')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setQuotes(data);
      })
      .catch(() => {})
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
        title="Your bulk price requests."
        sub="See the bulk prices you asked for and what we said."
        art={<Bachat width={190} move="tilt" />}
        crumb={<OrdersCrumb links={[{ href: '/profile', label: 'Account' }]} here="Bulk price requests" />}
      />
      <PageBody>
        {signedOut ? (
          <OrdersMessageCard
            title="Sign in to see your bulk price requests"
            actions={
              <>
                <PfLinkButton href="/sign-in" arrow>
                  Sign in
                </PfLinkButton>
                <PfLinkButton href="/quotes/new" tone="white">
                  Ask for a bulk price
                </PfLinkButton>
              </>
            }
          >
            You can also ask for a bulk price without signing in.
          </OrdersMessageCard>
        ) : (
          <>
            <OrdersTabs current="requests" requestCount={waiting ? undefined : quotes.length} />

            {waiting ? (
              <OrdersListSkeleton />
            ) : quotes.length === 0 ? (
              <OrdersMessageCard
                title="No bulk price requests yet"
                actions={
                  <>
                    <PfLinkButton href="/quotes/new" arrow>
                      Ask for a bulk price
                    </PfLinkButton>
                    <PfLinkButton href="/products" tone="white">
                      See what we sell
                    </PfLinkButton>
                  </>
                }
              >
                When you ask for a bulk price, it will show up here with our answer.
              </OrdersMessageCard>
            ) : (
              <div className="flex flex-col gap-6">
                <ul className="m-0 flex list-none flex-col gap-6 p-0">
                  {quotes.map((quote) => {
                    const config = STATUS_CONFIG[quote.status] ?? { label: quote.status, bg: '#FFFFFF' };
                    const items = quote.items ?? [];
                    const sent = shortDate(quote.createdAt);
                    const frequency = quote.expectedFrequency
                      ? FREQUENCY_LABELS[quote.expectedFrequency] ?? quote.expectedFrequency
                      : '';
                    return (
                      <li key={quote.id}>
                        <article className="pf-card flex flex-col gap-4 px-5 py-[22px] md:px-6">
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                            <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1.5">
                              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
                                <h2 className="pf-h text-[22px] leading-none md:text-[24px]">
                                  {sent ? `Request of ${sent}` : 'Bulk price request'}
                                </h2>
                                <span className="pf-chip" style={{ background: config.bg }}>
                                  {config.label}
                                </span>
                              </div>
                              <span className="text-[18px] font-semibold leading-[26px]">
                                {items.length > 0 ? itemsLine(items) : 'Written in your note'}
                              </span>
                              {frequency && (
                                <span className="text-[17px] font-semibold text-[#4A453B]">How often: {frequency}</span>
                              )}
                            </div>
                            {quote.cartTotal > 0 && (
                              <div className="flex flex-col sm:items-end">
                                <span className="text-[16px] font-semibold text-[#4A453B]">At regular price</span>
                                <span className="text-[24px] font-bold">{money(quote.cartTotal)}</span>
                              </div>
                            )}
                          </div>

                          {quote.status === 'responded' && (
                            <p className="m-0 rounded-xl border-[3px] border-[#14110F] bg-[#FFF1CF] px-4 py-3 text-[18px] font-semibold leading-[26px]">
                              We have sent you our price. Please check your email or phone.
                            </p>
                          )}
                          {quote.status === 'new' && (
                            <p className="m-0 rounded-xl border-[3px] border-[#14110F] bg-[#FFF8EA] px-4 py-3 text-[18px] font-semibold leading-[26px]">
                              We are looking at your request. We will call or email you within one working day.
                            </p>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <PfLinkButton href="/quotes/new" arrow>
                    Ask for a new price
                  </PfLinkButton>
                </div>
              </div>
            )}
          </>
        )}
      </PageBody>
    </PlayfulShell>
  );
}
