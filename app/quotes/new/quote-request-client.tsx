'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { ArrowRight, Check, Minus, Plus, Search, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCart } from '@/lib/cart-context';
import type { BusinessProfile } from '@/lib/types';

type QuoteProduct = {
  id: string;
  name: string;
  price: number;
  unit: string;
  moq: number;
  stepSize: number;
  image?: string;
  categoryName?: string;
};

const EMPTY_FORM = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  businessName: '',
  gstin: '',
  expectedFrequency: 'one-time',
  notes: '',
};

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function plural(unit: string, qty: number) {
  if (qty === 1) return unit;
  return /(x|s|ch|sh)$/i.test(unit) ? `${unit}es` : `${unit}s`;
}

/**
 * Request a quote: pick products and quantities (independent of the cart),
 * fill in business details, and send. Works signed in or out.
 */
export function QuoteRequestClient() {
  const { user, isSignedIn } = useUser();
  const { items: cartItems } = useCart();

  const [products, setProducts] = useState<QuoteProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [query, setQuery] = useState('');
  const [qty, setQty] = useState<Record<string, number>>({});
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!Array.isArray(data)) return;
        setProducts(
          data.map((p: any) => ({
            id: p.id,
            name: p.name,
            price: Number(p.price) || 0,
            unit: p.unit || 'unit',
            moq: Math.max(1, Number(p.moq) || 1),
            stepSize: Math.max(1, Number(p.stepSize) || 1),
            image: p.images?.[0],
            categoryName: p.categoryName,
          }))
        );
      })
      .catch(() => {})
      .finally(() => setLoadingProducts(false));
  }, []);

  // Start from whatever is already in the cart, once.
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current || cartItems.length === 0) return;
    seeded.current = true;
    setQty((prev) => {
      const next = { ...prev };
      for (const i of cartItems) if (!(i.productId in next)) next[i.productId] = i.quantity;
      return next;
    });
  }, [cartItems]);

  // Pre-fill contact details from the account and business profile.
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || user.fullName || '',
      customerEmail: prev.customerEmail || user.emailAddresses[0]?.emailAddress || '',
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
            (data.gstins?.find((g) => g.isDefault)?.gstin ?? data.gstins?.[0]?.gstin ?? ''),
        }));
      })
      .catch(() => {});
  }, [user]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.categoryName?.toLowerCase().includes(q)
    );
  }, [products, query]);

  const selected = useMemo(
    () => products.filter((p) => qty[p.id] > 0).map((p) => ({ ...p, quantity: qty[p.id] })),
    [products, qty]
  );
  const listTotal = selected.reduce((sum, p) => sum + p.price * p.quantity, 0);

  function change(p: QuoteProduct, dir: 1 | -1) {
    setQty((prev) => {
      const current = prev[p.id] ?? 0;
      const next = current === 0 ? p.moq : current + dir * p.stepSize;
      const copy = { ...prev };
      if (next < p.moq) delete copy[p.id];
      else copy[p.id] = next;
      return copy;
    });
    if (errors.items) setErrors((e) => ({ ...e, items: '' }));
  }

  function setField(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key] || (key === 'notes' && errors.items)) {
      setErrors((e) => ({ ...e, [key]: '', ...(key === 'notes' ? { items: '' } : {}) }));
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.customerName.trim().length < 2) next.customerName = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.customerEmail.trim())) next.customerEmail = 'Enter a valid email';
    if (form.customerPhone.trim().length < 7) next.customerPhone = 'Enter a valid phone number';
    if (!form.businessName.trim()) next.businessName = 'Enter your business name';
    if (selected.length === 0 && !form.notes.trim())
      next.items = 'Add at least one product, or write what you need in the notes.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      toast.error(next.items ?? 'Please fill in the highlighted fields.');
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
          items: selected.map((p) => ({
            productId: p.id,
            productName: p.name,
            quantity: p.quantity,
            price: p.price,
            unit: p.unit,
          })),
          cartTotal: listTotal,
          expectedFrequency: form.expectedFrequency,
          notes: form.notes.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'Could not send your request');
      }
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err: any) {
      toast.error(err.message ?? 'Could not send your request');
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-20 text-center md:py-28">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-900 text-turmeric-400">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight md:text-4xl">
          Request sent
        </h1>
        <p className="mt-3 text-muted-foreground">
          We will contact you at {form.customerEmail.trim()} with our best price within one working day.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="qx-cta h-12 px-6 text-[15px]">
            Keep shopping <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {isSignedIn && (
            <Link
              href="/quotes"
              className="inline-flex h-12 items-center rounded-full border border-ink-200 bg-white px-6 text-[15px] font-semibold hover:bg-surface-1"
            >
              View my quotes
            </Link>
          )}
        </div>
      </div>
    );
  }

  const fieldError = (key: string) =>
    errors[key] ? <p className="mt-1 text-xs text-destructive">{errors[key]}</p> : null;

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-[1280px] px-4 pb-28 pt-6 md:px-6 md:pb-16 md:pt-10">
      <nav className="text-[13px] text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Ask for a bulk price</span>
      </nav>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-[44px] md:leading-[1.05]">
        Ask for a bulk price
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Tell us what you need and how much. We will call or email you with our best price within one working day.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        {/* Step 1: products */}
        <section className="rounded-q-lg bg-white p-4 shadow-q-sm md:p-6" aria-labelledby="qr-products">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="qr-products" className="font-display text-xl font-bold">
              1. Choose products
            </h2>
            <p className="text-sm text-muted-foreground">
              {selected.length > 0
                ? `${selected.length} selected`
                : 'Prices shown are regular prices'}
            </p>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="h-12 rounded-full border-ink-200 bg-surface-1 pl-11"
            />
          </div>

          <ul className="mt-4 divide-y divide-border">
            {loadingProducts &&
              [...Array(4)].map((_, i) => (
                <li key={i} className="flex items-center gap-4 py-4">
                  <div className="h-16 w-16 animate-pulse rounded-[14px] bg-surface-1" />
                  <div className="h-4 flex-1 animate-pulse rounded bg-surface-1" />
                </li>
              ))}
            {!loadingProducts && visible.length === 0 && (
              <li className="py-10 text-center text-sm text-muted-foreground">
                {products.length === 0 ? 'No products are listed yet.' : `Nothing matches "${query}".`}{' '}
                Write what you need in the notes and we will find it for you.
              </li>
            )}
            {visible.map((p) => {
              const n = qty[p.id] ?? 0;
              return (
                <li key={p.id} className="flex items-center gap-3 py-4 md:gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-surface-1">
                    {p.image && (
                      <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      <span className="qx-price text-foreground">{inr(p.price)}</span> / {p.unit}
                      <span className="max-sm:hidden"> · Min. {p.moq} {plural(p.unit, p.moq)}</span>
                    </p>
                  </div>
                  {n > 0 ? (
                    <div className="flex h-11 shrink-0 items-center rounded-full bg-ink-900 text-bone">
                      <button
                        type="button"
                        onClick={() => change(p, -1)}
                        aria-label={n <= p.moq ? `Remove ${p.name}` : `Decrease ${p.name}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-[2ch] text-center text-sm font-bold tabular-nums" aria-live="polite">
                        {n}
                      </span>
                      <button
                        type="button"
                        onClick={() => change(p, 1)}
                        aria-label={`Increase ${p.name}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => change(p, 1)}
                      aria-label={`Add ${p.name}`}
                      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-ink-900 px-5 text-sm font-semibold hover:bg-ink-900 hover:text-bone"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" /> Add
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Step 2: details */}
        <section className="rounded-q-lg bg-white p-4 shadow-q-md md:p-6 lg:sticky lg:top-28" aria-labelledby="qr-details">
          <h2 id="qr-details" className="font-display text-xl font-bold">
            2. Your details
          </h2>

          <div className="mt-4 rounded-[14px] bg-surface-1 p-4">
            {selected.length === 0 ? (
              <p className={`text-sm ${errors.items ? 'text-destructive' : 'text-muted-foreground'}`}>
                {errors.items || 'No products added yet. Add some from the list, or write what you need in the notes.'}
              </p>
            ) : (
              <>
                <ul className="space-y-2 text-sm">
                  {selected.map((p) => (
                    <li key={p.id} className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {p.quantity} {plural(p.unit, p.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(({ [p.id]: _removed, ...rest }) => rest)}
                        aria-label={`Remove ${p.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-white hover:text-foreground"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
                  <span className="text-sm text-muted-foreground">At regular price</span>
                  <span className="qx-price text-lg">{inr(listTotal)}</span>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <Label htmlFor="qr-name">Your name</Label>
                <Input id="qr-name" autoComplete="name" value={form.customerName} onChange={(e) => setField('customerName', e.target.value)} aria-invalid={!!errors.customerName} className="mt-1.5 h-11" />
                {fieldError('customerName')}
              </div>
              <div>
                <Label htmlFor="qr-phone">Phone</Label>
                <Input id="qr-phone" type="tel" autoComplete="tel" value={form.customerPhone} onChange={(e) => setField('customerPhone', e.target.value)} aria-invalid={!!errors.customerPhone} className="mt-1.5 h-11" />
                {fieldError('customerPhone')}
              </div>
            </div>
            <div>
              <Label htmlFor="qr-email">Email</Label>
              <Input id="qr-email" type="email" autoComplete="email" value={form.customerEmail} onChange={(e) => setField('customerEmail', e.target.value)} aria-invalid={!!errors.customerEmail} className="mt-1.5 h-11" />
              {fieldError('customerEmail')}
            </div>
            <div>
              <Label htmlFor="qr-business">Business name</Label>
              <Input id="qr-business" autoComplete="organization" value={form.businessName} onChange={(e) => setField('businessName', e.target.value)} aria-invalid={!!errors.businessName} className="mt-1.5 h-11" />
              {fieldError('businessName')}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <Label htmlFor="qr-gstin">GST number (optional)</Label>
                <Input id="qr-gstin" value={form.gstin} maxLength={15} onChange={(e) => setField('gstin', e.target.value.toUpperCase())} className="mt-1.5 h-11 font-mono uppercase" />
              </div>
              <div>
                <Label htmlFor="qr-frequency">How often will you order?</Label>
                <Select value={form.expectedFrequency} onValueChange={(v) => setField('expectedFrequency', v)}>
                  <SelectTrigger id="qr-frequency" className="mt-1.5 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="one-time">Just once</SelectItem>
                    <SelectItem value="weekly">Every week</SelectItem>
                    <SelectItem value="fortnightly">Every two weeks</SelectItem>
                    <SelectItem value="monthly">Every month</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="qr-notes">Notes (optional)</Label>
              <Textarea id="qr-notes" rows={3} value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Need something not in the list? Write it here." className="mt-1.5" />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="qx-cta mt-6 h-14 w-full text-base">
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Sending…' : 'Send request'}
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            You pay nothing now. We reply within one working day.
          </p>
        </section>
      </div>
    </form>
  );
}
