'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBasket, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';

export default function CartPage() {
  const { items, removeItem, updateQuantity, itemCount, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-primary">
              <ShoppingBasket className="h-10 w-10" />
            </span>
            <h1 className="font-display text-3xl font-bold">Your basket is empty</h1>
            <p className="max-w-md text-muted-foreground">
              Nothing here yet. Browse our seasonal produce and pick something fresh for today.
            </p>
            <Button asChild size="lg" className="rounded-xl">
              <Link href="/products">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Start shopping
              </Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="eyebrow">Your basket</p>
        <h1 className="mb-8 mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} ready to go
        </h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 rounded-2xl border border-border/60 bg-card p-4"
              >
                <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-secondary/40">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ShoppingBasket className="h-8 w-8 text-muted-foreground/60" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{item.productName}</h3>
                      {item.selectedColor && (
                        <p className="text-sm text-muted-foreground">
                          Color: {item.selectedColor}
                        </p>
                      )}
                      {item.selectedSize && (
                        <p className="text-sm text-muted-foreground">
                          Size: {item.selectedSize}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-muted-foreground hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        disabled={item.quantity <= (item.moq ?? 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-auto min-w-8 px-1 text-center font-medium">
                        {item.quantity}
                        {item.unit && item.unit !== 'piece' && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            {item.quantity === 1 ? item.unit : `${item.unit}s`}
                          </span>
                        )}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="font-bold text-lg">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                  {item.moq && item.moq > 1 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Min. order: {item.moq} {item.moq === 1 ? item.unit : `${item.unit || 'piece'}s`}
                    </p>
                  )}
                </div>
              </div>
            ))}

            <div className="pt-4">
              <Button variant="outline" className="rounded-xl" asChild>
                <Link href="/products">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Continue shopping
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-border/60 bg-secondary/40 p-6">
              <h2 className="mb-4 font-display text-lg font-semibold">Order summary</h2>

              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.productName} × {item.quantity}
                    </span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t" />

              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground mt-2">
                <span>Shipping</span>
                <span>{totalPrice >= 200 ? 'Free' : '₹199'}</span>
              </div>

              <div className="my-4 border-t" />

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>
                  ₹
                  {(totalPrice >= 200
                    ? totalPrice
                    : totalPrice + 199
                  ).toFixed(2)}
                </span>
              </div>

              {totalPrice < 200 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Add ₹{(200 - totalPrice).toFixed(2)} more for free shipping
                </p>
              )}

              <Button className="mt-6 w-full rounded-xl" size="lg" asChild>
                <Link href="/checkout">Proceed to checkout</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
