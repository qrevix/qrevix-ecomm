'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser } from '@clerk/nextjs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import {
  PfBillRow,
  PfButton,
  PfChip,
  PfLinkButton,
  PfStepCard,
  pluralUnit,
} from '@/components/storefront/playful/ui';
import { BoxMascot, Zoom } from '@/components/storefront/playful/mascots';
import { useCart } from '@/lib/cart-context';
import { GstinSection, type GstinSectionValue } from '@/components/storefront/gstin-section';
import { computeTax } from '@/lib/tax';
import { isValidGstin } from '@/lib/gst';
import {
  getClientPincode,
  getSelectedDeliveryAddress,
  isValidPincode,
  pincodeRegion,
  pincodeState,
} from '@/lib/pincode';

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

const FREE_SHIPPING_THRESHOLD = 2000;
const STANDARD_SHIPPING = 99;

function formatINR(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

const DIALOG_CLASS =
  'w-[calc(100vw-32px)] max-w-[460px] gap-5 rounded-[18px] border-[3px] border-[#14110F] bg-[#FFFDF7] p-6 text-[#14110F] shadow-[8px_8px_0_#14110F] [font-family:var(--font-grandstander),sans-serif] sm:rounded-[18px] sm:p-7';
const DIALOG_FOCUS =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#14110F]';
const ERROR_BOX =
  'm-0 rounded-[12px] border-[3px] border-[#B3261E] bg-[#FFE4DF] px-4 py-3 text-[17px] font-bold leading-6 text-[#7A1F1A]';

/** One labelled input. The message under it is tied to the input for screen readers. */
function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`pf-label ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <span id={`${id}-error`} role="alert" className="pf-error">
          {error}
        </span>
      )}
    </div>
  );
}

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
  const [gstSection, setGstSection] = useState<GstinSectionValue>({
    enabled: false,
    gstin: '',
    businessName: '',
    saveToProfile: true,
  });
  const [shippingState, setShippingState] = useState('');
  const [deliveryHint, setDeliveryHint] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.fullName || '',
      email: user?.emailAddresses[0]?.emailAddress || '',
      country: 'India',
    },
  });

  useEffect(() => {
    const selected = getSelectedDeliveryAddress();
    const pin = selected?.pincode || getClientPincode();

    if (selected) {
      setValue('address', selected.address);
      setValue('zipCode', selected.pincode);
      setValue('city', selected.city || pincodeRegion(selected.pincode));
      setValue('state', selected.state || pincodeState(selected.pincode));
      setDeliveryHint(`${selected.label} · ${selected.address}`);
    } else if (isValidPincode(pin)) {
      setValue('zipCode', pin);
      setValue('city', pincodeRegion(pin));
      setValue('state', pincodeState(pin));
      setDeliveryHint(`Delivering to ${pincodeRegion(pin)} (${pin})`);
    }

    setValue('country', 'India');
  }, [setValue]);

  useEffect(() => {
    if (user?.fullName) setValue('name', user.fullName);
    const email = user?.emailAddresses[0]?.emailAddress;
    if (email) setValue('email', email);
  }, [user, setValue]);

  // Watch the state field so the tax breakdown updates live as the buyer types.
  const watchedState = watch('state');
  useEffect(() => {
    setShippingState(watchedState ?? '');
  }, [watchedState]);

  const shipping =
    totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;

  const taxBreakdown = useMemo(() => {
    return computeTax(
      items.map((i) => ({
        hsnCode: i.hsnCode,
        categoryName: i.categoryName,
        price: i.price,
        quantity: i.quantity,
      })),
      {
        buyerStateInput: shippingState,
        buyerGstin: gstSection.enabled ? gstSection.gstin : undefined,
      }
    );
  }, [items, shippingState, gstSection.enabled, gstSection.gstin]);

  const showGstLine = gstSection.enabled && taxBreakdown.subtotal > 0;
  const grandTotal = showGstLine
    ? taxBreakdown.total + shipping
    : totalPrice + shipping;

  if (items.length === 0 && !successOpen) {
    return (
      <PlayfulShell>
        <PageBand
          bg="#FFD25E"
          kicker="Checkout"
          title="Nothing to order."
          sub="Add something to your bag first."
          art={<Zoom width={250} />}
        />
        <PageBody>
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <BoxMascot width={200} move="tilt" />
            <h2 className="pf-h text-[clamp(28px,3vw,40px)]">Your bag is empty</h2>
            <p className="m-0 text-[20px] font-semibold">Pick something to get started.</p>
            <PfLinkButton href="/products" arrow>
              Shop now
            </PfLinkButton>
          </div>
        </PageBody>
      </PlayfulShell>
    );
  }

  const onSubmit = (data: CheckoutFormData) => {
    setPendingData(data);
    setError('');
    if (
      gstSection.enabled &&
      gstSection.gstin &&
      !isValidGstin(gstSection.gstin)
    ) {
      // Brief: if GSTIN is malformed, still allow but show confirmation modal.
      setConfirmOpen(true);
      return;
    }
    setConfirmOpen(true);
  };

  const confirmAndSend = async () => {
    if (!pendingData) return;
    setIsSubmitting(true);
    setError('');

    try {
      const body = {
        customer: pendingData,
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          price: i.price,
          unit: i.unit,
          image: i.image,
          hsnCode: i.hsnCode ?? '',
        })),
        subtotal: totalPrice,
        shipping,
        total: grandTotal,
        gst: gstSection.enabled
          ? {
              gstin: gstSection.gstin.trim().toUpperCase(),
              businessName: gstSection.businessName.trim(),
              saveToProfile: gstSection.saveToProfile,
              taxBreakdown,
            }
          : null,
      };
      const res = await fetch('/api/contact-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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

  const gstNumberLooksWrong =
    gstSection.enabled && !!gstSection.gstin && !isValidGstin(gstSection.gstin);

  return (
    <PlayfulShell>
      <PageBand
        bg="#FFD25E"
        kicker="Checkout"
        title="Almost done."
        sub="Tell us where to bring your order."
        art={<Zoom width={250} />}
      />

      <PageBody>
        <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
          <form
            id="checkout-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex min-w-0 flex-[1_1_560px] flex-col gap-8"
          >
            <PfStepCard step={1} title="Your details">
              <div className="flex flex-wrap gap-x-5 gap-y-[18px]">
                <Field id="name" label="Full name" error={errors.name?.message} className="flex-[1_1_260px]">
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Priya Sharma"
                    className="pf-in"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    {...register('name')}
                  />
                </Field>
                <Field id="phone" label="Phone number" error={errors.phone?.message} className="flex-[1_1_260px]">
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    className="pf-in"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    {...register('phone')}
                  />
                </Field>
                <Field id="email" label="Email" error={errors.email?.message} className="flex-[1_1_100%]">
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="priya@example.com"
                    className="pf-in"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    {...register('email')}
                  />
                </Field>
              </div>
            </PfStepCard>

            <PfStepCard step={2} title="Where to deliver">
              {deliveryHint && (
                <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[18px] font-bold leading-6 text-[#1B5E88]">
                  <PfChip bg="#CFE8F8">Filled in for you</PfChip>
                  <span className="min-w-0 break-words">{deliveryHint}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-x-5 gap-y-[18px]">
                <Field id="address" label="Street address" error={errors.address?.message} className="flex-[1_1_100%]">
                  <input
                    id="address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Flat 4B, 123 Banjara Hills"
                    className="pf-in"
                    aria-invalid={!!errors.address}
                    aria-describedby={errors.address ? 'address-error' : undefined}
                    {...register('address')}
                  />
                </Field>
                <Field id="city" label="City" error={errors.city?.message} className="flex-[1_1_180px]">
                  <input
                    id="city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Hyderabad"
                    className="pf-in"
                    aria-invalid={!!errors.city}
                    aria-describedby={errors.city ? 'city-error' : undefined}
                    {...register('city')}
                  />
                </Field>
                <Field id="state" label="State" error={errors.state?.message} className="flex-[1_1_180px]">
                  <input
                    id="state"
                    type="text"
                    autoComplete="address-level1"
                    placeholder="Telangana"
                    className="pf-in"
                    aria-invalid={!!errors.state}
                    aria-describedby={errors.state ? 'state-error' : undefined}
                    {...register('state')}
                  />
                </Field>
                <Field id="zipCode" label="PIN code" error={errors.zipCode?.message} className="flex-[1_1_140px]">
                  <input
                    id="zipCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="500034"
                    className="pf-in"
                    aria-invalid={!!errors.zipCode}
                    aria-describedby={errors.zipCode ? 'zipCode-error' : undefined}
                    {...register('zipCode')}
                  />
                </Field>
                <Field id="country" label="Country" error={errors.country?.message} className="flex-[1_1_100%]">
                  <input
                    id="country"
                    type="text"
                    autoComplete="country-name"
                    placeholder="India"
                    className="pf-in"
                    aria-invalid={!!errors.country}
                    aria-describedby={errors.country ? 'country-error' : undefined}
                    {...register('country')}
                  />
                </Field>
              </div>
            </PfStepCard>

            <GstinSection
              step={3}
              value={gstSection}
              onChange={setGstSection}
              defaultBusinessName={user?.fullName ?? ''}
            />

            <PfStepCard step={4} title="Anything else?">
              <Field id="notes" label="Notes for us (optional)" className="flex-[1_1_100%]">
                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Best time to deliver, a landmark near you, what to send if something runs out, and so on."
                  className="pf-in"
                  {...register('notes')}
                />
              </Field>
            </PfStepCard>
          </form>

          <aside
            aria-label="Your order"
            className="pf-card flex w-full min-w-0 max-w-[440px] flex-[1_1_340px] flex-col gap-4 !bg-[#FFF8EA] p-5 md:p-7 lg:sticky lg:top-[104px]"
          >
            <h2 className="pf-h text-[30px]">Your order</h2>

            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3.5">
                  <div className="pf-thumb relative h-16 w-16 overflow-hidden">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    )}
                  </div>
                  <span className="min-w-0 flex-1 break-words text-[18px] font-bold leading-6">
                    {item.productName}
                    <br />
                    <span className="font-semibold tabular-nums">
                      {item.quantity} {pluralUnit(item.unit, item.quantity)} × {formatINR(item.price)}
                    </span>
                  </span>
                  <span className="flex-none text-[19px] font-bold tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 border-t-2 border-[#D8D2C2] pt-4 tabular-nums">
              <PfBillRow label={showGstLine ? 'Items total (before GST)' : 'Items total'} value={formatINR(totalPrice)} />
              {showGstLine ? (
                taxBreakdown.isInterState ? (
                  <PfBillRow label="IGST" value={formatINR(taxBreakdown.igst)} />
                ) : (
                  <>
                    <PfBillRow label="CGST" value={formatINR(taxBreakdown.cgst)} />
                    <PfBillRow label="SGST" value={formatINR(taxBreakdown.sgst)} />
                  </>
                )
              ) : null}
              <PfBillRow label="Delivery" value={shipping === 0 ? 'Free' : formatINR(shipping)} />
            </div>

            <div className="border-t-[3px] border-[#14110F] pt-4 tabular-nums">
              <PfBillRow big label="To pay (about)" value={formatINR(grandTotal)} />
            </div>

            {showGstLine && (
              <p className="m-0 text-[16px] font-semibold leading-[22px]">
                GST at {taxBreakdown.rate.toFixed(2)}%.{' '}
                {taxBreakdown.isInterState
                  ? `Going to another state (${taxBreakdown.sellerState} to ${taxBreakdown.buyerState || '?'}).`
                  : `Within the same state (${taxBreakdown.sellerState}).`}
              </p>
            )}

            {error && (
              <p role="alert" className={ERROR_BOX}>
                {error}
              </p>
            )}

            <PfButton type="submit" form="checkout-form" tone="blue" size="lg" arrow disabled={isSubmitting}>
              Place order
            </PfButton>

            <p className="m-0 text-center text-[16px] font-semibold leading-[22px]">
              You pay nothing right now. We call or email you in a few hours to
              confirm stock, delivery time and payment. The final price depends
              on stock and today&apos;s market rate.
            </p>

            <Link href="/cart" className="pf-link inline-flex min-h-[44px] items-center self-center text-[18px]">
              Back to bag
            </Link>
          </aside>
        </div>
      </PageBody>

      {/* Confirmation dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className={DIALOG_CLASS}>
          <div className="flex flex-col gap-2 pr-6">
            <DialogTitle className="pf-h text-[26px] tracking-normal">Place order?</DialogTitle>
            <DialogDescription className="text-[18px] font-semibold leading-6 text-[#14110F]">
              We will send your bag and your details to our orders team. They
              will call you or email {pendingData?.email} to confirm.
            </DialogDescription>
          </div>

          {gstNumberLooksWrong && (
            <p role="alert" className={ERROR_BOX}>
              Check this: the GST number you typed ({gstSection.gstin}) does not
              look right. You can place the order without a GST bill, or go
              back and fix it.
            </p>
          )}

          {error && (
            <p role="alert" className={ERROR_BOX}>
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2.5 rounded-[12px] border-2 border-[#D8D2C2] bg-white p-4 tabular-nums">
            <PfBillRow label="Items" value={items.length} />
            <PfBillRow label="To pay (about)" value={formatINR(grandTotal)} />
            {gstSection.enabled && (
              <PfBillRow
                label="GST bill"
                value={<span className="break-all">{gstSection.gstin ? gstSection.gstin : 'Yes'}</span>}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <PfButton
              tone="white"
              size="sm"
              onClick={() => setConfirmOpen(false)}
              disabled={isSubmitting}
              className={`flex-[1_1_120px] ${DIALOG_FOCUS}`}
            >
              Back
            </PfButton>
            <PfButton
              tone="blue"
              size="sm"
              onClick={confirmAndSend}
              disabled={isSubmitting}
              className={`flex-[1_1_180px] ${DIALOG_FOCUS}`}
            >
              {isSubmitting ? 'Sending…' : 'Yes, place order'}
            </PfButton>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success dialog */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className={DIALOG_CLASS}>
          <div className="flex flex-col gap-2 pr-6">
            <span className="self-start">
              <PfChip bg="#CFE8F8">Done</PfChip>
            </span>
            <DialogTitle className="pf-h text-[26px] tracking-normal">We got your order</DialogTitle>
            <DialogDescription className="text-[18px] font-semibold leading-6 text-[#14110F]">
              Thanks, {submittedOrder && pendingData?.name}. Your order number
              is{' '}
              <span className="break-all font-bold">{submittedOrder?.orderNumber}</span>
              . We will contact you soon to confirm and set up delivery.
            </DialogDescription>
          </div>

          <div className="flex flex-wrap gap-3">
            <PfButton
              tone="white"
              size="sm"
              onClick={() => router.push('/products')}
              className={`flex-[1_1_160px] ${DIALOG_FOCUS}`}
            >
              Keep shopping
            </PfButton>
            {submittedOrder && (
              <PfButton
                size="sm"
                onClick={() => router.push(`/orders/${submittedOrder.orderId}`)}
                className={`flex-[1_1_160px] ${DIALOG_FOCUS}`}
              >
                See my order
              </PfButton>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </PlayfulShell>
  );
}
