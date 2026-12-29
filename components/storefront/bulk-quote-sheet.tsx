'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { PfBillRow, PfButton, rupees } from './playful/ui';
import { useCart } from '@/lib/cart-context';
import type { BusinessProfile } from '@/lib/types';

export const BULK_QUOTE_OPEN_EVENT = 'qrevix:open-bulk-quote';

export function openBulkQuote() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(BULK_QUOTE_OPEN_EVENT));
}

export function BulkQuoteSheet() {
  const { user } = useUser();
  const { items, totalPrice } = useCart();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    businessName: '',
    gstin: '',
    expectedFrequency: 'one-time',
    notes: '',
  });

  // Listen for the global open event so navbar / cart banner can both trigger it.
  useEffect(() => {
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener(BULK_QUOTE_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(BULK_QUOTE_OPEN_EVENT, onOpen);
  }, []);

  // Pre-fill from Clerk + BusinessProfile when sheet opens.
  useEffect(() => {
    if (!open) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || user?.fullName || '',
      customerEmail:
        prev.customerEmail || user?.emailAddresses[0]?.emailAddress || '',
    }));
    fetch('/api/business-profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        if (!raw || raw.error) return;
        const data = raw as BusinessProfile;
        setForm((prev) => ({
          ...prev,
          businessName: prev.businessName || data.businessName || '',
          gstin:
            prev.gstin ||
            (data.gstins?.find((g) => g.isDefault)?.gstin ??
              data.gstins?.[0]?.gstin ??
              ''),
        }));
      })
      .catch(() => {
        // signed-out users get 401; harmless
      });
  }, [open, user]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit() {
    const newErrors: Record<string, string> = {};
    if (!form.customerName.trim()) newErrors.customerName = 'Enter your name.';
    if (!form.customerEmail.trim()) newErrors.customerEmail = 'Enter your email.';
    if (!form.customerPhone.trim()) newErrors.customerPhone = 'Enter your phone number.';
    else if (form.customerPhone.trim().length < 7) newErrors.customerPhone = 'Enter a 10 digit phone number.';
    if (!form.businessName.trim()) newErrors.businessName = 'Enter your shop, your community or your own name.';
    if (!form.expectedFrequency) newErrors.expectedFrequency = 'Choose how often you will buy.';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill in the marked boxes.');
      return;
    }
    if (items.length === 0) {
      toast.error('Add something to your bag first.');
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          customerEmail: form.customerEmail.trim(),
          customerPhone: form.customerPhone.trim(),
          businessName: form.businessName.trim(),
          gstin: form.gstin.trim().toUpperCase(),
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            quantity: i.quantity,
            price: i.price,
            unit: i.unit,
          })),
          cartTotal: totalPrice,
          expectedFrequency: form.expectedFrequency,
          notes: form.notes.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'We could not send your request. Please try again.');
      }
      toast.success(
        'We got your request. We will reply within one working day.'
      );
      setOpen(false);
      setForm({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        businessName: '',
        gstin: '',
        expectedFrequency: 'one-time',
        notes: '',
      });
      setErrors({});
    } catch (err: any) {
      toast.error(err.message ?? 'We could not send your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  /** What every text box shares: its value, its mistake and clearing it while typing. */
  const field = (key: keyof typeof form) => ({
    id: `bq-${key}`,
    className: 'pf-in',
    value: form[key],
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `bq-${key}-error` : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value = key === 'gstin' ? e.target.value.toUpperCase() : e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
    },
  });
  const mistake = (key: keyof typeof form) =>
    errors[key] ? (
      <span id={`bq-${key}-error`} className="pf-error">
        {errors[key]}
      </span>
    ) : null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-l-[3px] border-[#14110F] bg-[#FFFDF7] p-0 text-[#14110F] [font-family:var(--font-grandstander),sans-serif] sm:max-w-lg [&>button:last-child]:flex [&>button:last-child]:h-11 [&>button:last-child]:w-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full [&>button:last-child]:border-[3px] [&>button:last-child]:border-[#14110F] [&>button:last-child]:bg-white [&>button:last-child]:text-[#14110F] [&>button:last-child]:opacity-100"
      >
        <div className="border-b-[3px] border-[#14110F] bg-[#FFC387] py-6 pl-5 pr-[72px] md:pl-7">
          <SheetTitle className="pf-h text-[26px] text-[#14110F] md:text-[30px]">Need a lot?</SheetTitle>
          <SheetDescription className="mt-2 text-[17px] font-semibold leading-6 text-[#14110F]">
            Tell us about you. We come back with a lower price within one working day.
          </SheetDescription>
        </div>

        <div className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-5 py-6 md:px-7">
          <label className="pf-label">
            Your name
            <input {...field('customerName')} autoComplete="name" />
            {mistake('customerName')}
          </label>
          <label className="pf-label">
            Phone number
            <input {...field('customerPhone')} type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
            {mistake('customerPhone')}
          </label>
          <label className="pf-label">
            Email
            <input {...field('customerEmail')} type="email" autoComplete="email" />
            {mistake('customerEmail')}
          </label>
          <label className="pf-label">
            Shop, community or your own name
            <input {...field('businessName')} autoComplete="organization" />
            {mistake('businessName')}
          </label>
          <label className="pf-label">
            GST number (if you have one)
            <input {...field('gstin')} maxLength={15} />
          </label>
          <label className="pf-label">
            How often will you buy?
            <select {...field('expectedFrequency')}>
              <option value="one-time">Just once</option>
              <option value="weekly">Every week</option>
              <option value="fortnightly">Every two weeks</option>
              <option value="monthly">Every month</option>
              <option value="other">Something else</option>
            </select>
            {mistake('expectedFrequency')}
          </label>
          <label className="pf-label">
            Anything else we should know?
            <textarea {...field('notes')} />
          </label>

          {items.length > 0 ? (
            <div className="flex flex-col gap-3 rounded-[14px] border-[3px] border-[#14110F] bg-[#FFF8EA] p-4 tabular-nums">
              <h3 className="pf-h text-[20px]">In your bag</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[17px] font-semibold leading-6">
                {items.slice(0, 6).map((i) => (
                  <li key={i.productId} className="flex justify-between gap-4">
                    <span className="min-w-0 break-words">{i.productName}</span>
                    <span className="flex-none">
                      {i.quantity} x {rupees(i.price)}
                    </span>
                  </li>
                ))}
                {items.length > 6 && <li>and {items.length - 6} more</li>}
              </ul>
              <div className="border-t-[3px] border-[#14110F] pt-3">
                <PfBillRow label="Total now" value={rupees(totalPrice)} />
              </div>
            </div>
          ) : (
            <p className="m-0 rounded-[12px] border-[3px] border-[#14110F] bg-[#FFE9A8] px-4 py-3 text-[17px] font-bold leading-6">
              Your bag is empty. Add something first, then ask for a bulk price.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3 border-t-[3px] border-[#14110F] bg-[#FFF8EA] px-5 py-4 md:px-7">
          <SheetClose asChild>
            <button type="button" className="pf-button pf-button-white pf-button-sm flex-[1_1_120px]" disabled={submitting}>
              Not now
            </button>
          </SheetClose>
          <PfButton size="sm" onClick={submit} disabled={submitting} className="flex-[2_1_200px]">
            {submitting ? 'Sending' : 'Ask for a bulk price'}
          </PfButton>
        </div>
      </SheetContent>
    </Sheet>
  );
}
