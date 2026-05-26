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

function formatUnit(unit: string, qty: number) {
  if (qty === 1) return unit;
  if (unit.endsWith('s')) return unit;
  return `${unit}s`;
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
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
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

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementsBar />
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Your basket
        </p>
        <h1 className="mb-6 mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} ready to go
        </h1>

        {totalPrice > 25000 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-sm">
                <span className="font-semibold">Have a large order?</span>{' '}
                <span className="text-muted-foreground">
                  Cart over ₹25,000 may qualify for a custom quote with sharper
                  pricing.
                </span>
              </p>
            </div>
            <Button onClick={openBulkQuote} size="sm" className="gap-2">
              <FileText className="h-3.5 w-3.5" />
              Request a custom quote
            </Button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-3">
            {items.map((item) => {
              const lineTotal = item.price * item.quantity;
              const originalLineTotal =
                (item.originalPrice ?? item.price) * item.quantity;
              const savings = Math.max(0, originalLineTotal - lineTotal);
              const tier = activeTier(item.quantity, item.priceTiers);
              const upcoming = nextTier(item.quantity, item.priceTiers);
              const belowMoq = item.quantity < (item.moq ?? 1);
              const liveStock = stockMap[item.productId];
              const isOutOfStock = liveStock != null && liveStock <= 0;
              const stockLow = liveStock != null && liveStock > 0 && item.quantity >= liveStock;

              return (
                <div
                  key={item.productId}
                  className={`rounded-xl border p-4 ${isOutOfStock ? 'border-destructive/40 bg-destructive/5 opacity-70' : 'border-border/60 bg-card'}`}
                >
                  <div className="flex gap-4">
                    <Link
                      href={item.slug ? `/products/${item.slug}` : '/products'}
                      prefetch
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-secondary"
                    >
                      {item.image && (
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={item.slug ? `/products/${item.slug}` : '/products'}
                            className="block truncate font-semibold transition-colors hover:text-primary"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {formatINR(item.price)}/{item.unit}
                            {item.originalPrice && item.originalPrice > item.price && (
                              <span className="ml-1.5 text-xs text-muted-foreground line-through">
                                {formatINR(item.originalPrice)}
                              </span>
                            )}
                          </p>
                        </div>
                        <button
                          aria-label="Remove"
                          onClick={() => setPendingRemove(item.productId)}
                          className="text-muted-foreground transition-colors hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-md border border-border tabular-nums">
                          <button
                            type="button"
                            aria-label="Decrease"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - (item.stepSize ?? 1))
                            }
                            disabled={isOutOfStock || item.quantity <= (item.moq ?? 1)}
                            className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-secondary disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[3rem] text-center text-sm font-semibold">
                            {item.quantity}{' '}
                            <span className="text-xs font-normal text-muted-foreground">
                              {formatUnit(item.unit, item.quantity)}
                            </span>
                          </span>
                          <button
                            type="button"
                            aria-label="Increase"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + (item.stepSize ?? 1))
                            }
                            disabled={isOutOfStock || (liveStock != null ? item.quantity >= liveStock : (item.stock != null && item.quantity >= item.stock))}
                            className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-secondary disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-display text-base font-bold tabular-nums">
                          {formatINR(lineTotal)}
                        </span>
                      </div>

                      {tier && savings > 0 && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
                          <TrendingUp className="h-3 w-3" />
                          You unlocked the {tier.minQty}+ {item.unit} tier — saved {formatINR(savings)}
                        </p>
                      )}

                      {!tier && upcoming && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-md border border-primary/30 bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground">
                          <TrendingUp className="h-3 w-3" />
                          Add {upcoming.minQty - item.quantity} more {item.unit} to unlock {formatINR(upcoming.price)}/{item.unit}
                        </p>
                      )}

                      {belowMoq && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-[11px] font-medium text-destructive">
                          <AlertCircle className="h-3 w-3" />
                          Add {(item.moq ?? 1) - item.quantity} more {item.unit} to reach minimum order
                        </p>
                      )}

                      {isOutOfStock && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-[11px] font-medium text-destructive">
                          <AlertCircle className="h-3 w-3" />
                          Out of stock — remove this item to proceed
                        </p>
                      )}

                      {stockLow && !isOutOfStock && (
                        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-800">
                          <AlertCircle className="h-3 w-3" />
                          Only {liveStock} {item.unit} available — quantity adjusted
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Button variant="outline" asChild>
                <Link href="/products">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Continue shopping
                </Link>
              </Button>
            </div>
          </div>

          <div>
            <div className="sticky top-24 rounded-xl border border-border/60 bg-secondary/30 p-5">
              <h2 className="mb-4 font-display text-base font-semibold">
                Order summary
              </h2>

              <dl className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-muted-foreground">
                  <dt>
                    Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </dt>
                  <dd>{formatINR(totalPrice)}</dd>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-primary">
                    <dt>Bulk discount</dt>
                    <dd>−{formatINR(totalSavings)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <dt>Shipping</dt>
                  <dd>{shipping === 0 ? 'Free' : formatINR(shipping)}</dd>
                </div>
                <div className="my-2 border-t" />
                <div className="flex justify-between text-base font-bold">
                  <dt>Total</dt>
                  <dd>{formatINR(grandTotal)}</dd>
                </div>
              </dl>

              {totalPrice < FREE_SHIPPING_THRESHOLD && (
                <p className="mt-2 rounded-md border border-primary/30 bg-secondary px-2 py-1.5 text-[11px] text-secondary-foreground">
                  Add {formatINR(FREE_SHIPPING_THRESHOLD - totalPrice)} more for free delivery
                </p>
              )}

              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <FileText className="h-3.5 w-3.5" />
                Need a GST invoice? Add your GSTIN at checkout.
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified suppliers · Secure checkout
              </p>

              {items.some((i) => stockMap[i.productId] != null && stockMap[i.productId] <= 0) ? (
                <Button size="lg" className="mt-5 w-full" disabled>
                  Remove out-of-stock items to proceed
                </Button>
              ) : (
                <Button asChild size="lg" className="mt-5 w-full">
                  <Link href="/checkout">Proceed to checkout</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <AlertDialog open={pendingRemove !== null} onOpenChange={(open) => { if (!open) setPendingRemove(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from cart?</AlertDialogTitle>
            <AlertDialogDescription>
              This item will be removed from your cart. You can always add it back later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (pendingRemove) removeItem(pendingRemove); setPendingRemove(null); }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
