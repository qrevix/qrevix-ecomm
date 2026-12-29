'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import { openBulkQuote } from '@/components/storefront/bulk-quote-sheet';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { PfBillRow, PfButton, PfLinkButton, pluralUnit } from '@/components/storefront/playful/ui';
import { BoxMascot, Jhola } from '@/components/storefront/playful/mascots';
import { useCart } from '@/lib/cart-context';
import { activeTier, nextTier } from '@/lib/types';

const FREE_SHIPPING_THRESHOLD = 2000;
const STANDARD_SHIPPING = 99;

function formatINR(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

type Tone = 'error' | 'warn' | 'info' | 'success';

interface AlertItem {
  quantity: number;
  unit: string;
  moq?: number;
  price: number;
  originalPrice?: number;
  priceTiers?: { minQty: number; price: number }[];
}

/** The one message that matters most for a line. An "error" blocks checkout. */
function getItemAlert(item: AlertItem, liveStock: number | undefined) {
  const tier = activeTier(item.quantity, item.priceTiers);
  const upcoming = nextTier(item.quantity, item.priceTiers);
  const belowMoq = item.quantity < (item.moq ?? 1);
  const isOutOfStock = liveStock != null && liveStock <= 0;
  const stockLow =
    liveStock != null && liveStock > 0 && item.quantity >= liveStock;

  if (isOutOfStock) {
    return { tone: 'error' as const, text: 'Out of stock. Remove it to go on.' };
  }
  if (belowMoq) {
    const moq = item.moq ?? 1;
    return {
      tone: 'error' as const,
      text: `Smallest order is ${moq} ${pluralUnit(item.unit, moq)}. Add ${moq - item.quantity} more.`,
    };
  }
  if (stockLow) {
    return {
      tone: 'warn' as const,
      text: `Only ${liveStock} ${pluralUnit(item.unit, liveStock ?? 0)} left`,
    };
  }
  if (!tier && upcoming) {
    return {
      tone: 'info' as const,
      text: `Add ${upcoming.minQty - item.quantity} more to pay ${formatINR(upcoming.price)} a ${item.unit}`,
    };
  }
  if (tier) {
    const savings =
      ((item.originalPrice ?? item.price) - item.price) * item.quantity;
    if (savings > 0) {
      return {
        tone: 'success' as const,
        text: `Lower price is on. You save ${formatINR(savings)}`,
      };
    }
  }
  return null;
}

/** Every message that applies to a line, most serious first. */
function getItemNotes(item: AlertItem, liveStock: number | undefined) {
  const notes: { tone: Tone; text: string }[] = [];
  const tier = activeTier(item.quantity, item.priceTiers);
  const upcoming = nextTier(item.quantity, item.priceTiers);
  const moq = item.moq ?? 1;
  const belowMoq = item.quantity < moq;
  const isOutOfStock = liveStock != null && liveStock <= 0;
  const stockLow =
    liveStock != null && liveStock > 0 && item.quantity >= liveStock;
  const savings = Math.max(
    0,
    ((item.originalPrice ?? item.price) - item.price) * item.quantity
  );

  if (isOutOfStock) {
    notes.push({ tone: 'error', text: 'Out of stock. Remove it to go on.' });
  }
  if (belowMoq) {
    notes.push({
      tone: 'error',
      text: `Smallest order is ${moq} ${pluralUnit(item.unit, moq)}. Add ${moq - item.quantity} more.`,
    });
  }
  if (stockLow && !isOutOfStock) {
    notes.push({
      tone: 'warn',
      text: `Only ${liveStock} ${pluralUnit(item.unit, liveStock ?? 0)} left`,
    });
  }
  if (tier && savings > 0) {
    notes.push({
      tone: 'success',
      text: `Lower price is on. You save ${formatINR(savings)}`,
    });
  }
  if (!tier && upcoming) {
    notes.push({
      tone: 'info',
      text: `Add ${upcoming.minQty - item.quantity} more to pay ${formatINR(upcoming.price)} a ${item.unit}`,
    });
  }
  return notes;
}

const NOTE_STYLE: Record<Tone, string> = {
  error: 'bg-[#FFD9D2] text-[#7A1F1A]',
  warn: 'bg-[#FFE9A8] text-[#14110F]',
  success: 'bg-[#CFE8F8] text-[#14110F]',
  info: 'bg-[#FFF1CF] text-[#14110F]',
};

const DIALOG_CLASS =
  'w-[calc(100vw-32px)] max-w-[440px] gap-5 rounded-[18px] border-[3px] border-[#14110F] bg-[#FFFDF7] p-6 text-[#14110F] shadow-[8px_8px_0_#14110F] [font-family:var(--font-grandstander),sans-serif] sm:rounded-[18px] sm:p-7';

export function CartClient() {
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const {
    items,
    removeItem,
    updateQuantity,
    syncStock,
    itemCount,
    totalPrice,
    totalSavings,
  } = useCart();

  useEffect(() => {
    if (items.length === 0) return;
    const ids = items.map((i) => i.productId).join(',');
    fetch(`/api/products?ids=${ids}`)
      .then((r) => r.json())
      .then((products: any[]) => {
        if (!Array.isArray(products)) return;
        const map: Record<string, number> = {};
        for (const p of products) {
          map[p.id] = p.stock ?? 0;
        }
        setStockMap(map);
        syncStock(map);
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  if (items.length === 0) {
    return (
      <PlayfulShell>
        <PageBand
          bg="#FFC387"
          kicker="Your bag"
          title="Nothing here yet."
          sub="Your bag is waiting for its first item."
          art={<Jhola width={190} move="bounce" />}
        />
        <PageBody>
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <BoxMascot width={200} move="tilt" />
            <h2 className="pf-h text-[clamp(28px,3vw,40px)]">Your bag is empty</h2>
            <p className="m-0 text-[20px] font-semibold">Pick something to get started.</p>
            <PfLinkButton href="/products" arrow>
              Shop now
            </PfLinkButton>
            <Link href="/orders" className="pf-link inline-flex min-h-[44px] items-center text-[18px]">
              See my old orders
            </Link>
          </div>
        </PageBody>
      </PlayfulShell>
    );
  }

  const shipping = totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const grandTotal = totalPrice + shipping;
  const amountForFreeDelivery = FREE_SHIPPING_THRESHOLD - totalPrice;

  const hasBlockedCheckout = items.some((item) => {
    const liveStock = stockMap[item.productId];
    const alert = getItemAlert(item, liveStock);
    return alert?.tone === 'error';
  });

  // "6 boxes" when everything is sold in the same unit, else "6 items".
  const sameUnit = items.every((i) => i.unit === items[0].unit);
  const countUnit = sameUnit ? pluralUnit(items[0].unit, itemCount) : itemCount === 1 ? 'item' : 'items';
  const countLabel = sameUnit
    ? `${items[0].unit.charAt(0).toUpperCase()}${pluralUnit(items[0].unit, 2).slice(1)}`
    : 'Items';

  const pendingItem = items.find((i) => i.productId === pendingRemove);

  return (
    <PlayfulShell>
      <PageBand
        bg="#FFC387"
        kicker="Your bag"
        title="Nice picks."
        sub={`${itemCount} ${countUnit} in your bag. Check them and go to checkout.`}
        art={<Jhola width={190} move="bounce" />}
      />

      <PageBody>
        {totalPrice > 25000 && (
          <div className="mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-[18px] border-[3px] border-[#14110F] bg-[#FFD25E] p-5 md:px-7">
            <p className="m-0 min-w-0 flex-[1_1_320px] text-[19px] font-semibold leading-7">
              <span className="font-bold">Big order?</span> Bags over ₹25,000 can get a
              lower price. Ask us and we will work it out for you.
            </p>
            <PfButton tone="white" size="sm" onClick={openBulkQuote}>
              Ask for a bulk price
            </PfButton>
          </div>
        )}

        <div className="flex flex-wrap items-start gap-x-14 gap-y-12">
          <section aria-label="Items in your bag" className="min-w-0 flex-[1_1_560px] border-t-[3px] border-[#14110F]">
            <ul className="m-0 list-none p-0">
              {items.map((item) => {
                const lineTotal = item.price * item.quantity;
                const liveStock = stockMap[item.productId];
                const isOutOfStock = liveStock != null && liveStock <= 0;
                const notes = getItemNotes(item, liveStock);
                const step = item.stepSize ?? 1;
                const href = item.slug ? `/products/${item.slug}` : '/products';
                const canDecrease = !(isOutOfStock || item.quantity <= (item.moq ?? 1));
                const canIncrease = !(
                  isOutOfStock ||
                  (liveStock != null
                    ? item.quantity >= liveStock
                    : item.stock != null && item.quantity >= item.stock)
                );

                return (
                  <li
                    key={item.productId}
                    className={`flex flex-wrap items-center gap-x-5 gap-y-4 border-b-2 border-[#D8D2C2] py-[22px] ${
                      isOutOfStock ? 'bg-[#FFF0EC]' : ''
                    }`}
                  >
                    <Link
                      href={href}
                      prefetch
                      aria-label={item.productName}
                      className="pf-thumb relative block h-[88px] w-[88px] overflow-hidden sm:h-[104px] sm:w-[104px]"
                    >
                      {item.image && (
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          className="object-cover object-center"
                          sizes="104px"
                        />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-1.5">
                      <Link
                        href={href}
                        className="pf-h break-words text-[20px] leading-[1.1] text-[#14110F] no-underline hover:underline sm:text-[24px]"
                      >
                        {item.productName}
                      </Link>
                      <span className="text-[18px] font-semibold">
                        {formatINR(item.price)} a {item.unit}
                      </span>
                      {notes.length > 0 && (
                        <div className="flex flex-col items-start gap-1.5">
                          {notes.map((n) => (
                            <span
                              key={n.text}
                              role={n.tone === 'error' ? 'alert' : undefined}
                              className={`rounded-[10px] border-2 border-[#14110F] px-2.5 py-1 text-[16px] font-bold leading-[22px] ${NOTE_STYLE[n.tone]}`}
                            >
                              {n.text}
                            </span>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${item.productName}`}
                        onClick={() => setPendingRemove(item.productId)}
                        className="pf-link min-h-[44px] self-start text-[17px]"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-[1_1_auto] items-center justify-between gap-4 sm:flex-none">
                      <div
                        role="group"
                        aria-label={`How many: ${item.productName}`}
                        className="inline-flex h-[52px] flex-none items-center rounded-full border-[3px] border-[#14110F] bg-white"
                      >
                        <button
                          type="button"
                          className="pf-step"
                          aria-label={`${step} ${pluralUnit(item.unit, step)} less`}
                          onClick={() => updateQuantity(item.productId, item.quantity - step)}
                          disabled={!canDecrease}
                        >
                          &minus;
                        </button>
                        <span className="min-w-[44px] px-1 text-center text-[20px] font-bold tabular-nums" aria-live="polite">
                          {item.quantity}
                          <span className="sr-only"> {pluralUnit(item.unit, item.quantity)}</span>
                        </span>
                        <button
                          type="button"
                          className="pf-step"
                          aria-label={`${step} ${pluralUnit(item.unit, step)} more`}
                          onClick={() => updateQuantity(item.productId, item.quantity + step)}
                          disabled={!canIncrease}
                        >
                          +
                        </button>
                      </div>
                      <span className="min-w-[96px] text-right text-[22px] font-bold tabular-nums sm:min-w-[130px]">
                        {formatINR(lineTotal)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Link href="/products" className="pf-link mt-3 inline-flex min-h-[48px] items-center text-[19px]">
              + Add more
            </Link>
          </section>

          <aside
            aria-label="Your bill"
            className="pf-card flex w-full min-w-0 max-w-[440px] flex-[1_1_340px] flex-col gap-4 !bg-[#FFF8EA] p-5 md:p-7"
          >
            <h2 className="pf-h text-[30px]">Your bill</h2>
            <PfBillRow label={countLabel} value={itemCount} />
            <PfBillRow label="Items total" value={formatINR(totalPrice)} />
            {totalSavings > 0 && (
              <div className="text-[#1B5E88]">
                <PfBillRow label="You saved" value={`−${formatINR(totalSavings)}`} />
              </div>
            )}
            <PfBillRow label="Delivery" value={shipping === 0 ? 'Free' : formatINR(shipping)} />
            <div className="border-t-[3px] border-[#14110F] pt-4">
              <PfBillRow big label="To pay" value={formatINR(grandTotal)} />
            </div>

            {amountForFreeDelivery > 0 && (
              <p className="m-0 rounded-[12px] border-2 border-[#14110F] bg-[#FFE9A8] px-3.5 py-2.5 text-[17px] font-bold leading-6">
                Add {formatINR(amountForFreeDelivery)} more and delivery is free.
              </p>
            )}

            <p className="m-0 text-[16px] font-semibold leading-[22px]">
              Need a GST bill? Add your GST number on the next step.
            </p>

            {hasBlockedCheckout ? (
              <>
                <PfButton size="lg" disabled aria-describedby="bag-blocked-note">
                  Go to checkout
                </PfButton>
                <p id="bag-blocked-note" role="alert" className="pf-error m-0 text-center">
                  Fix the items marked in red first.
                </p>
              </>
            ) : (
              <PfLinkButton href="/checkout" size="lg" arrow>
                Go to checkout
              </PfLinkButton>
            )}
            <button
              type="button"
              onClick={openBulkQuote}
              className="pf-link inline-flex min-h-[44px] items-center self-center text-[18px]"
            >
              Buying a lot? Ask for a bulk price
            </button>
          </aside>
        </div>
      </PageBody>

      {/* Phone: total and checkout always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-[#14110F] bg-[#FFF8EA] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1 tabular-nums">
            <p className="m-0 text-[22px] font-bold leading-7">{formatINR(grandTotal)}</p>
            <p className="m-0 truncate text-[15px] font-semibold">
              {itemCount} {countUnit}
              {shipping > 0 ? `, +${formatINR(shipping)} delivery` : ', free delivery'}
            </p>
          </div>
          {hasBlockedCheckout ? (
            <PfButton size="sm" disabled className="shrink-0">
              Fix items
            </PfButton>
          ) : (
            <PfLinkButton href="/checkout" size="sm" className="shrink-0">
              Checkout
            </PfLinkButton>
          )}
        </div>
      </div>

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
      >
        <AlertDialogContent className={DIALOG_CLASS}>
          <div className="flex flex-col gap-2">
            <AlertDialogTitle className="pf-h text-[26px] tracking-normal">
              Take this out?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[18px] font-semibold leading-6 text-[#14110F]">
              You can add it back any time from the shop.
            </AlertDialogDescription>
          </div>

          {pendingItem && (
            <div className="flex items-center gap-3.5 rounded-[12px] border-2 border-[#D8D2C2] bg-white p-3">
              <div className="pf-thumb relative h-16 w-16 overflow-hidden">
                {pendingItem.image && (
                  <Image src={pendingItem.image} alt="" fill className="object-cover" sizes="64px" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="m-0 line-clamp-2 text-[18px] font-bold leading-6">
                  {pendingItem.productName}
                </p>
                <p className="m-0 text-[16px] font-semibold tabular-nums">
                  {pendingItem.quantity} {pluralUnit(pendingItem.unit, pendingItem.quantity)},{' '}
                  {formatINR(pendingItem.price * pendingItem.quantity)}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <AlertDialogPrimitive.Cancel asChild>
              <button type="button" className="pf-button pf-button-white pf-button-sm flex-[1_1_140px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#14110F]">
                Keep it
              </button>
            </AlertDialogPrimitive.Cancel>
            <AlertDialogPrimitive.Action asChild>
              <button
                type="button"
                className="pf-button pf-button-sm flex-[1_1_140px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#14110F]"
                onClick={() => {
                  if (pendingRemove) removeItem(pendingRemove);
                  setPendingRemove(null);
                }}
              >
                Remove
              </button>
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </PlayfulShell>
  );
}
