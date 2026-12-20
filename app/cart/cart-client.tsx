'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBasket,
  ArrowLeft,
  TrendingUp,
  AlertCircle,
  FileText,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavbarClient as Navbar } from '@/components/storefront/navbar-client';
import { AnnouncementsBar } from '@/components/storefront/announcements-bar';
import { Footer } from '@/components/storefront/footer';
import { openBulkQuote } from '@/components/storefront/bulk-quote-sheet';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useCart } from '@/lib/cart-context';
import { activeTier, nextTier } from '@/lib/types';

const FREE_SHIPPING_THRESHOLD = 2000;
const STANDARD_SHIPPING = 99;

function formatINR(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function getItemAlert(item: {
  quantity: number;
  unit: string;
  moq?: number;
  price: number;
  originalPrice?: number;
  priceTiers?: { minQty: number; price: number }[];
}, liveStock: number | undefined) {
  const tier = activeTier(item.quantity, item.priceTiers);
  const upcoming = nextTier(item.quantity, item.priceTiers);
  const belowMoq = item.quantity < (item.moq ?? 1);
  const isOutOfStock = liveStock != null && liveStock <= 0;
  const stockLow =
    liveStock != null && liveStock > 0 && item.quantity >= liveStock;

  if (isOutOfStock) {
    return { tone: 'error' as const, text: 'Out of stock — remove to continue' };
  }
  if (belowMoq) {
    return {
      tone: 'error' as const,
      text: `Min order ${item.moq ?? 1} ${item.unit} — add ${(item.moq ?? 1) - item.quantity} more`,
    };
  }
  if (stockLow) {
    return {
      tone: 'warn' as const,
      text: `Only ${liveStock} ${item.unit} left`,
    };
  }
  if (!tier && upcoming) {
    return {
      tone: 'info' as const,
      text: `Add ${upcoming.minQty - item.quantity} more for ${formatINR(upcoming.price)}/${item.unit}`,
    };
  }
  if (tier) {
    const savings =
      ((item.originalPrice ?? item.price) - item.price) * item.quantity;
    if (savings > 0) {
      return {
        tone: 'success' as const,
        text: `Bulk tier unlocked — you save ${formatINR(savings)}`,
      };
    }
  }
  return null;
}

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
      <div className="min-h-screen bg-background">
        <AnnouncementsBar />
        <Navbar />
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-5 text-center">
            <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-tint-sand text-ink-900">
              <ShoppingBasket className="h-8 w-8" />
            </span>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Your cart is empty
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              Reorder your last delivery in one tap, or browse today&apos;s bulk deals.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild size="lg">
                <Link href="/products">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Browse products
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/orders">View past orders</Link>
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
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

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementsBar />
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] px-4 pb-32 pt-4 md:px-6 lg:py-8 lg:pb-16">
        {/* Mobile header */}
        <div className="mb-4 flex items-center gap-3 lg:mb-6">
          <Link
            href="/products"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-q-sm lg:hidden"
            aria-label="Back to shop"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">
              Your cart
            </h1>
            <p className="text-[13px] text-muted-foreground lg:text-[15px]">
              {items.length} {items.length === 1 ? 'product' : 'products'} · {itemCount} {itemCount === 1 ? 'unit' : 'units'}
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex h-11 shrink-0 items-center rounded-full border border-input bg-white px-4 text-[13px] font-semibold text-foreground lg:hidden"
          >
            Add more
          </Link>
        </div>

        {totalPrice > 25000 && (
          <div className="mb-4 hidden flex-wrap items-center justify-between gap-3 rounded-[14px] bg-info-100 px-[18px] py-3.5 text-info-800 lg:mb-6 lg:flex">
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.8} />
              <p className="text-sm">
                <span className="font-semibold">Have a large order?</span>{' '}
                <span>
                  Cart over ₹25,000 may qualify for a custom quote with sharper
                  pricing.
                </span>
              </p>
            </div>
            <Button onClick={openBulkQuote} variant="outline" className="h-11 gap-2 rounded-full border-ink-200 bg-white px-5">
              <FileText className="h-3.5 w-3.5" />
              Request a custom quote
            </Button>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
          <div className="lg:space-y-3">
            <section aria-label="Items" className="overflow-hidden rounded-q-lg bg-white shadow-q-sm">
              {items.map((item, index) => {
                const lineTotal = item.price * item.quantity;
                const liveStock = stockMap[item.productId];
                const isOutOfStock = liveStock != null && liveStock <= 0;
                const alert = getItemAlert(item, liveStock);

                return (
                  <div
                    key={item.productId}
                    className={`relative px-4 py-4 lg:px-5 lg:py-[18px] ${
                      index < items.length - 1 ? 'border-b border-border' : ''
                    } ${isOutOfStock ? 'bg-destructive/5' : ''}`}
                  >
                    <div className="flex gap-3 lg:gap-4">
                      <Link
                        href={item.slug ? `/products/${item.slug}` : '/products'}
                        prefetch
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-tint-sky lg:h-20 lg:w-20"
                      >
                        {item.image && (
                          <Image
                            src={item.image}
                            alt=""
                            fill
                            className="object-cover object-center"
                            sizes="80px"
                          />
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={item.slug ? `/products/${item.slug}` : '/products'}
                            className="line-clamp-2 min-w-0 flex-1 text-[15px] font-semibold leading-5 text-foreground hover:underline lg:pr-8 lg:text-base"
                          >
                            {item.productName}
                          </Link>
                          <div className="flex items-center gap-1.5">
                            <span className="qx-price shrink-0 text-base lg:text-xl">
                              {formatINR(lineTotal)}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove"
                              onClick={() => setPendingRemove(item.productId)}
                              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-ink-50 hover:text-destructive lg:hidden"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="mt-1 text-[13px] text-muted-foreground tabular-nums">
                          {formatINR(item.price)}
                          <span className="text-muted-foreground/70">/{item.unit}</span>
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex h-10 items-center rounded-full border-[1.5px] border-ink-900 bg-white p-0.5 tabular-nums">
                            <button
                              type="button"
                              aria-label="Decrease"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - (item.stepSize ?? 1)
                                )
                              }
                              disabled={
                                isOutOfStock || item.quantity <= (item.moq ?? 1)
                              }
                              className="flex h-7 w-7 items-center justify-center text-primary transition-colors hover:bg-primary/10 disabled:opacity-40"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[62px] px-1.5 text-center text-sm font-bold text-foreground">
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + (item.stepSize ?? 1)
                                )
                              }
                              disabled={
                                isOutOfStock ||
                                (liveStock != null
                                  ? item.quantity >= liveStock
                                  : item.stock != null &&
                                    item.quantity >= item.stock)
                              }
                              className="flex h-7 w-7 items-center justify-center text-primary transition-colors hover:bg-primary/10 disabled:opacity-40"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {alert && (
                          <p
                            className={`mt-1.5 text-[10px] font-medium leading-snug lg:hidden ${
                              alert.tone === 'error'
                                ? 'text-destructive'
                                : alert.tone === 'warn'
                                  ? 'text-warning-800'
                                  : alert.tone === 'success'
                                    ? 'text-success-800'
                                    : 'text-muted-foreground'
                            }`}
                          >
                            {alert.text}
                          </p>
                        )}

                        <div className="mt-2 hidden space-y-1.5 lg:block">
                          {(() => {
                            const tier = activeTier(item.quantity, item.priceTiers);
                            const upcoming = nextTier(item.quantity, item.priceTiers);
                            const belowMoq = item.quantity < (item.moq ?? 1);
                            const stockLow =
                              liveStock != null &&
                              liveStock > 0 &&
                              item.quantity >= liveStock;
                            const savings = Math.max(
                              0,
                              ((item.originalPrice ?? item.price) - item.price) *
                                item.quantity
                            );
                            return (
                              <>
                                {tier && savings > 0 && (
                                  <p className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2.5 py-1 text-xs font-semibold text-success-800">
                                    <TrendingUp className="h-3 w-3" />
                                    Bulk tier — saved {formatINR(savings)}
                                  </p>
                                )}
                                {!tier && upcoming && (
                                  <p className="inline-flex items-center gap-1 rounded-full bg-turmeric-100 px-2.5 py-1 text-xs font-semibold text-turmeric-800">
                                    <TrendingUp className="h-3 w-3" />
                                    Add {upcoming.minQty - item.quantity} more{' '}
                                    {item.unit} for {formatINR(upcoming.price)}/
                                    {item.unit}
                                  </p>
                                )}
                                {belowMoq && (
                                  <p className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-[11px] font-medium text-destructive">
                                    <AlertCircle className="h-3 w-3" />
                                    Min order {(item.moq ?? 1) - item.quantity}{' '}
                                    more {item.unit}
                                  </p>
                                )}
                                {isOutOfStock && (
                                  <p className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-[11px] font-medium text-destructive">
                                    <AlertCircle className="h-3 w-3" />
                                    Out of stock
                                  </p>
                                )}
                                {stockLow && !isOutOfStock && (
                                  <p className="inline-flex items-center gap-1 rounded-full bg-warning-100 px-2.5 py-1 text-xs font-semibold text-warning-800">
                                    <AlertCircle className="h-3 w-3" />
                                    Only {liveStock} {item.unit} left
                                  </p>
                                )}
                              </>
                            );
                          })()}
                        </div>

                        <button
                          type="button"
                          aria-label="Remove"
                          onClick={() => setPendingRemove(item.productId)}
                          className="mt-2 hidden h-8 text-[13px] font-medium text-muted-foreground underline hover:text-destructive lg:inline-flex lg:items-center lg:gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Mobile bill */}
            <div className="mt-4 rounded-q-lg bg-white p-4 shadow-q-sm lg:hidden">
              <h2 className="mb-2 font-display text-[17px] font-semibold">
                Bill details
              </h2>
              <dl className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Item total</dt>
                  <dd className="font-medium text-foreground">{formatINR(totalPrice)}</dd>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-success-800">
                    <dt>Savings</dt>
                    <dd>−{formatINR(totalSavings)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <dt>Delivery fee</dt>
                  <dd className="font-medium text-foreground">
                    {shipping === 0 ? (
                      <span className="text-success-800">Free</span>
                    ) : (
                      formatINR(shipping)
                    )}
                  </dd>
                </div>
                <div className="my-1 border-t border-dashed border-black/10" />
                <div className="flex items-baseline justify-between font-semibold">
                  <dt>Total</dt>
                  <dd className="qx-price text-xl">{formatINR(grandTotal)}</dd>
                </div>
              </dl>
              {amountForFreeDelivery > 0 && (
                <p className="mt-2 rounded-[10px] bg-turmeric-50 px-3 py-2 text-center text-xs font-medium text-turmeric-800">
                  Add {formatINR(amountForFreeDelivery)} more for free delivery
                </p>
              )}
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                GST invoice available at checkout
              </p>
            </div>

            <Link
              href="/products"
              className="mt-4 hidden h-11 items-center gap-1.5 text-[15px] font-semibold text-foreground hover:underline lg:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" />
              Keep shopping
            </Link>
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-[150px] rounded-q-lg bg-white p-6 shadow-q-md">
              <h2 className="mb-5 font-display text-xl font-semibold">
                Order summary
              </h2>

              <dl className="space-y-3 text-[15px] tabular-nums">
                <div className="flex justify-between text-muted-foreground">
                  <dt>
                    Items ({itemCount} {itemCount === 1 ? 'unit' : 'units'})
                  </dt>
                  <dd>{formatINR(totalPrice)}</dd>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-success-800">
                    <dt>Bulk savings</dt>
                    <dd>−{formatINR(totalSavings)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <dt>Delivery</dt>
                  <dd>{shipping === 0 ? 'Free' : formatINR(shipping)}</dd>
                </div>
                <div className="!mt-4 border-t border-border" />
                <div className="flex items-baseline justify-between pt-1">
                  <dt className="text-base font-semibold text-foreground">Total</dt>
                  <dd className="qx-price text-[28px] leading-8 text-foreground">{formatINR(grandTotal)}</dd>
                </div>
              </dl>

              {amountForFreeDelivery > 0 && (
                <p className="mt-3 rounded-[10px] bg-turmeric-50 px-3 py-2 text-[13px] text-turmeric-800">
                  Add {formatINR(amountForFreeDelivery)} more for free delivery
                </p>
              )}

              <p className="mt-5 inline-flex items-center gap-2 text-[13px] text-muted-foreground">
                <FileText className="h-3.5 w-3.5" />
                Need a GST invoice? Add your GSTIN at checkout.
              </p>
              <p className="mt-1.5 inline-flex items-center gap-2 text-[13px] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified suppliers · Secure checkout
              </p>

              {hasBlockedCheckout ? (
                <button type="button" className="qx-cta mt-5 h-[52px] w-full text-[15px]" disabled>
                  Remove out-of-stock items to proceed
                </button>
              ) : (
                <Link href="/checkout" className="qx-cta mt-5 h-[52px] w-full text-base focus-visible:outline-none focus-visible:shadow-q-focus">
                  Proceed to checkout
                </Link>
              )}
              <button
                type="button"
                onClick={openBulkQuote}
                className="mt-2 h-11 w-full text-sm font-semibold text-foreground hover:underline"
              >
                Request a quote instead
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile sticky checkout */}
      <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-q-xl bg-white px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-q-nav lg:hidden">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1 tabular-nums">
            <p className="qx-price text-xl leading-6">{formatINR(grandTotal)}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
              {shipping > 0 ? ` · +${formatINR(shipping)} delivery` : ' · Free delivery'}
            </p>
          </div>
          {hasBlockedCheckout ? (
            <button type="button" className="qx-cta h-[52px] shrink-0 px-6 text-[15px]" disabled>
              Fix items
            </button>
          ) : (
            <Link href="/checkout" className="qx-cta h-[52px] shrink-0 px-7 text-base focus-visible:outline-none focus-visible:shadow-q-focus">
              Checkout
            </Link>
          )}
        </div>
      </div>

      <div className="hidden lg:block">
        <Footer />
      </div>

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
      >
        <AlertDialogContent className="fixed inset-x-0 bottom-0 top-auto max-h-[85vh] w-full max-w-full translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-t-[28px] border-0 p-0 shadow-[0_-12px_48px_rgba(0,0,0,0.18)] data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom sm:inset-x-auto sm:bottom-auto sm:left-[50%] sm:top-[50%] sm:max-w-[400px] sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl sm:shadow-xl sm:data-[state=closed]:slide-out-to-left-1/2 sm:data-[state=closed]:slide-out-to-top-[48%] sm:data-[state=open]:slide-in-from-left-1/2 sm:data-[state=open]:slide-in-from-top-[48%]">
          {(() => {
            const pendingItem = items.find((i) => i.productId === pendingRemove);
            return (
              <>
                <div className="flex justify-center pt-3 sm:hidden">
                  <span className="h-1 w-10 rounded-full bg-border/80" />
                </div>

                <div className="px-5 pb-2 pt-4 text-center sm:px-6 sm:pt-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FBE3E1]">
                    <Trash2 className="h-6 w-6 text-destructive" />
                  </div>
                  <AlertDialogHeader className="space-y-2 text-center sm:text-center">
                    <AlertDialogTitle className="font-display text-xl font-bold tracking-tight">
                      Remove this item?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
                      You can add it back anytime from the product page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  {pendingItem && (
                    <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/50 bg-secondary/30 p-3 text-left">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
                        {pendingItem.image && (
                          <Image
                            src={pendingItem.image}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                          {pendingItem.productName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                          {pendingItem.quantity} {pendingItem.unit} ·{' '}
                          {formatINR(pendingItem.price * pendingItem.quantity)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <AlertDialogFooter className="flex-row gap-3 border-t border-border/40 bg-background/95 p-4 sm:p-5">
                  <AlertDialogCancel className="mt-0 h-11 flex-1 rounded-full border-ink-200 text-sm font-semibold">
                    Keep item
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="mt-0 h-11 flex-1 rounded-full border-[1.5px] border-destructive bg-transparent text-sm font-semibold text-[#7A1F1A] hover:bg-[#FBE3E1] focus:ring-destructive"
                    onClick={() => {
                      if (pendingRemove) removeItem(pendingRemove);
                      setPendingRemove(null);
                    }}
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </>
            );
          })()}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
