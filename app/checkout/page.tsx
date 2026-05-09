'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser } from '@clerk/nextjs';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCart } from '@/lib/cart-context';
import { ShoppingBasket, ArrowLeft, CheckCircle, Phone } from 'lucide-react';

const checkoutSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().min(4, 'PIN code is required'),
  country: z.string().min(2, 'Country is required'),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useUser();
  const { items, totalPrice, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderNumber: string;
    orderId: string;
  } | null>(null);
  const [error, setError] = useState('');
  const [pendingData, setPendingData] = useState<CheckoutFormData | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.fullName || '',
      email: user?.emailAddresses[0]?.emailAddress || '',
      country: 'India',
    },
  });

  const shipping = totalPrice >= 200 ? 0 : 199;
  const orderTotal = totalPrice + shipping;

  if (items.length === 0 && !successOpen) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-primary">
              <ShoppingBasket className="h-10 w-10" />
            </span>
            <h1 className="font-display text-3xl font-bold">Your basket is empty</h1>
            <Button asChild className="rounded-xl">
              <Link href="/products">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Shop now
              </Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const onSubmit = (data: CheckoutFormData) => {
    setPendingData(data);
    setError('');
    setConfirmOpen(true);
  };

  const confirmAndSend = async () => {
    if (!pendingData) return;
    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/contact-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: pendingData,
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            quantity: i.quantity,
            price: i.price,
            unit: i.unit,
            image: i.image,
          })),
          subtotal: totalPrice,
          shipping,
          total: orderTotal,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to submit your order request.');
      }

      setSubmittedOrder({ orderNumber: json.orderNumber, orderId: json.orderId });
      clearCart();
      setConfirmOpen(false);
      setSuccessOpen(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4 -ml-3 text-primary hover:text-primary">
            <Link href="/cart">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to basket
            </Link>
          </Button>
          <p className="eyebrow">Almost there</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Request your order
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Share your details below — our team will contact you to confirm
            availability, delivery slot, and payment. No card charged right now.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="rounded-2xl border border-border/60 bg-card p-6">
                <h2 className="mb-6 font-display text-xl font-semibold">Your details</h2>

                <div className="grid gap-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full name</Label>
                      <Input id="name" placeholder="Priya Sharma" {...register('name')} />
                      {errors.name && (
                        <p className="text-sm text-red-500">{errors.name.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="priya@example.com"
                        {...register('email')}
                      />
                      {errors.email && (
                        <p className="text-sm text-red-500">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      {...register('phone')}
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-500">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Street address</Label>
                    <Input
                      id="address"
                      placeholder="Flat 4B, 123 Banjara Hills"
                      {...register('address')}
                    />
                    {errors.address && (
                      <p className="text-sm text-red-500">{errors.address.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input id="city" placeholder="Hyderabad" {...register('city')} />
                      {errors.city && (
                        <p className="text-sm text-red-500">{errors.city.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" placeholder="Telangana" {...register('state')} />
                      {errors.state && (
                        <p className="text-sm text-red-500">{errors.state.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zipCode">PIN code</Label>
                      <Input id="zipCode" placeholder="500034" {...register('zipCode')} />
                      {errors.zipCode && (
                        <p className="text-sm text-red-500">{errors.zipCode.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" placeholder="India" {...register('country')} />
                    {errors.country && (
                      <p className="text-sm text-red-500">{errors.country.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes for the team (optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Preferred delivery time, substitution preferences, landmark, etc."
                      rows={3}
                      {...register('notes')}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full rounded-xl"
                disabled={isSubmitting}
              >
                <Phone className="mr-2 h-5 w-5" />
                Contact me to place order
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                We&apos;ll call or email you within a few hours to confirm. Nothing
                is charged at this step.
              </p>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-border/60 bg-card p-6">
              <h2 className="mb-4 font-display text-lg font-semibold">Order summary</h2>

              <div className="mb-4 space-y-3">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-secondary/40">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBasket className="h-5 w-5 text-muted-foreground/60" />
                        </div>
                      )}
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">{item.productName}</p>
                    </div>
                    <span className="text-sm font-medium">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t pt-4">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Delivery</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>Estimated total</span>
                  <span>₹{orderTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-secondary p-3 text-sm text-primary">
                <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>
                  Final pricing confirmed over call — subject to availability and
                  current market rates.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Send order request?</DialogTitle>
            <DialogDescription>
              We&apos;ll share your basket and contact details with our orders
              team. They&apos;ll call or email {pendingData?.email} to confirm.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-2 rounded-xl bg-secondary/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium">{items.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated total</span>
              <span className="font-semibold">₹{orderTotal.toFixed(2)}</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Back
            </Button>
            <Button
              onClick={confirmAndSend}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              {isSubmitting ? 'Sending…' : 'Yes, send request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success dialog */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle className="h-6 w-6" />
            </div>
            <DialogTitle className="font-display text-xl">
              Order request received
            </DialogTitle>
            <DialogDescription>
              Thanks, {submittedOrder && pendingData?.name}. Your reference
              number is{' '}
              <span className="font-mono font-semibold text-foreground">
                {submittedOrder?.orderNumber}
              </span>
              . We&apos;ll reach out to you shortly to confirm and arrange delivery.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => router.push('/products')}
            >
              Keep shopping
            </Button>
            {submittedOrder && (
              <Button
                className="rounded-xl"
                onClick={() => router.push(`/orders/${submittedOrder.orderId}`)}
              >
                View order
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
