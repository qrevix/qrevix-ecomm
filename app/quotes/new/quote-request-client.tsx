'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { PfButton, PfLinkButton, PfStepCard, pluralUnit as plural } from '@/components/storefront/playful/ui';
import { Bachat } from '@/components/storefront/playful/mascots';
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

/** The real choices for "How often will you order?". */
const FREQUENCIES = [
  { value: 'one-time', label: 'Just once' },
  { value: 'weekly', label: 'Every week' },
  { value: 'fortnightly', label: 'Every two weeks' },
  { value: 'monthly', label: 'Every month' },
  { value: 'other', label: 'Other' },
];

const NEXT_STEPS = [
  'You tell us what you need.',
  'We call or email you with our best price within one working day.',
  'You say yes. We bring your order.',
];

/**
 * Ask for a bulk price: pick products and quantities (independent of the bag),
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
    if (!form.businessName.trim()) next.businessName = 'Enter your shop, your community or your own name';
    if (selected.length === 0 && !form.notes.trim())
      next.items = 'Add at least one product, or write what you need in the "Something else?" box.';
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
      <>
        <PageBand
          bg="#8FCBEF"
          kicker="Bulk price"
          title="Request sent!"
          sub="We will call or email you with our best price within one working day."
          art={<Bachat width={200} move="cheer" />}
        />
        <PageBody>
          <div role="status" className="pf-card mx-auto flex max-w-[720px] flex-col items-center gap-4 bg-[#FFF8EA] px-5 py-10 text-center md:px-10 md:py-12">
            <h2 className="pf-h text-[26px] md:text-[34px]">We got your request</h2>
            <p className="m-0 max-w-[520px] break-words text-[19px] font-semibold leading-7">
              We will write to you at {form.customerEmail.trim()}. You pay nothing now.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-3">
              <PfLinkButton href="/products" arrow>
                Keep shopping
              </PfLinkButton>
              {isSignedIn && (
                <PfLinkButton href="/quotes" tone="white">
                  See my requests
                </PfLinkButton>
              )}
            </div>
          </div>
        </PageBody>
      </>
    );
  }

  const fieldError = (key: string) =>
    errors[key] ? (
      <span id={`qr-${key}-error`} className="pf-error">
        {errors[key]}
      </span>
    ) : null;
  const errorProps = (key: string) => ({
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `qr-${key}-error` : undefined,
  });

  const totalQty = selected.reduce((sum, p) => sum + p.quantity, 0);
  const oneUnit = selected.length > 0 && selected.every((p) => p.unit === selected[0].unit);
  const requestSize =
    selected.length === 0
      ? ''
      : oneUnit
        ? `${totalQty} ${plural(selected[0].unit, totalQty)} in this request`
        : `${selected.length} ${selected.length === 1 ? 'product' : 'products'} in this request`;

  return (
    <>
      <PageBand
        bg="#F58C7C"
        kicker="Bulk price"
        title="Big order? Pay less."
        sub="For your shop, an event or your whole community. Tell us what you need and how much, and we will give you a lower price."
        art={<Bachat width={200} move="cheer" />}
      />
      <PageBody>
        <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
          <form onSubmit={submit} noValidate className="flex min-w-0 flex-[1_1_320px] flex-col gap-8 md:flex-[1_1_580px]">
            {/* Step 1: products */}
            <PfStepCard step={1} title="What do you need?">
              <label className="pf-label">
                Find a product
                <input
                  type="search"
                  className="pf-in"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a name"
                />
              </label>
              <p className="m-0 text-[17px] font-semibold text-[#4A453B]" aria-live="polite">
                {selected.length > 0 ? `${selected.length} picked. ` : ''}Prices shown are regular prices.
              </p>

              <ul className="m-0 list-none border-t-[3px] border-[#14110F] p-0">
                {loadingProducts &&
                  [...Array(4)].map((_, i) => (
                    <li key={i} className="flex items-center gap-[18px] border-b-2 border-[#D8D2C2] py-4" aria-hidden="true">
                      <div className="h-[72px] w-[72px] flex-none animate-pulse rounded-xl bg-[#EFE9DA] motion-reduce:animate-none" />
                      <div className="h-5 flex-1 animate-pulse rounded bg-[#EFE9DA] motion-reduce:animate-none" />
                    </li>
                  ))}
                {!loadingProducts && visible.length === 0 && (
                  <li className="border-b-2 border-[#D8D2C2] py-8 text-center text-[18px] font-semibold leading-[26px]">
                    {products.length === 0 ? 'No products are listed yet.' : `Nothing matches "${query}".`}{' '}
                    Write what you need in the box below and we will find it for you.
                  </li>
                )}
                {visible.map((p) => {
                  const n = qty[p.id] ?? 0;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-x-[18px] gap-y-3 border-b-2 border-[#D8D2C2] py-4">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" width={72} height={72} loading="lazy" className="pf-thumb h-[72px] w-[72px]" />
                      ) : (
                        <span className="pf-thumb h-[72px] w-[72px]" aria-hidden="true" />
                      )}
                      <span className="flex min-w-0 flex-[1_1_150px] flex-col gap-1">
                        <span className="pf-h break-words text-[19px] leading-[1.1] md:text-[21px]">{p.name}</span>
                        <span className="text-[17px] font-semibold text-[#4A453B]">
                          <span className="font-bold text-[#14110F]">{inr(p.price)}</span> a {p.unit} · Min. {p.moq} {plural(p.unit, p.moq)}
                        </span>
                      </span>
                      <span className="flex flex-none items-center gap-3">
                        <span className="inline-flex h-[52px] flex-none items-center rounded-full border-[3px] border-[#14110F] bg-white">
                          <button
                            type="button"
                            className="pf-step"
                            onClick={() => change(p, -1)}
                            disabled={n === 0}
                            aria-label={n <= p.moq ? `Remove ${p.name}` : `Less ${p.name}`}
                          >
                            &minus;
                          </button>
                          <span className="min-w-[44px] text-center text-[20px] font-bold" aria-live="polite">
                            {n}
                          </span>
                          <button
                            type="button"
                            className="pf-step"
                            onClick={() => change(p, 1)}
                            aria-label={n === 0 ? `Add ${p.name}` : `More ${p.name}`}
                          >
                            +
                          </button>
                        </span>
                        <span className="min-w-[52px] text-[17px] font-bold uppercase">{plural(p.unit, n === 1 ? 1 : 2)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <label className="pf-label">
                Something else? (optional)
                <textarea
                  className="pf-in"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  placeholder="Need something not in the list? Write it here."
                  aria-describedby={errors.items ? 'qr-items-error' : undefined}
                />
              </label>
            </PfStepCard>

            {/* Step 2: how often */}
            <PfStepCard step={2} title="How often will you order?">
              <div role="group" aria-label="How often will you order?" className="flex flex-wrap gap-x-3.5 gap-y-3">
                {FREQUENCIES.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    className="pf-tab"
                    style={{ minHeight: 52, padding: '0 22px', fontSize: 18, boxShadow: '4px 4px 0 #8C8676' }}
                    aria-pressed={form.expectedFrequency === f.value}
                    onClick={() => setField('expectedFrequency', f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </PfStepCard>

            {/* Step 3: details */}
            <PfStepCard step={3} title="Your details">
              <div className="flex flex-wrap gap-x-5 gap-y-[18px]">
                <label className="pf-label flex-[1_1_240px]">
                  Your name
                  <input className="pf-in" type="text" autoComplete="name" value={form.customerName} onChange={(e) => setField('customerName', e.target.value)} {...errorProps('customerName')} />
                  {fieldError('customerName')}
                </label>
                <label className="pf-label flex-[1_1_240px]">
                  Phone
                  <input className="pf-in" type="tel" autoComplete="tel" value={form.customerPhone} onChange={(e) => setField('customerPhone', e.target.value)} {...errorProps('customerPhone')} />
                  {fieldError('customerPhone')}
                </label>
                <label className="pf-label flex-[1_1_240px]">
                  Email
                  <input className="pf-in" type="email" autoComplete="email" value={form.customerEmail} onChange={(e) => setField('customerEmail', e.target.value)} {...errorProps('customerEmail')} />
                  {fieldError('customerEmail')}
                </label>
                <label className="pf-label flex-[1_1_240px]">
                  Shop, community or your own name
                  <input className="pf-in" type="text" autoComplete="organization" value={form.businessName} onChange={(e) => setField('businessName', e.target.value)} {...errorProps('businessName')} />
                  {fieldError('businessName')}
                </label>
                <label className="pf-label flex-[1_1_100%]">
                  GST number (optional)
                  <input className="pf-in uppercase" type="text" value={form.gstin} maxLength={15} autoCapitalize="characters" onChange={(e) => setField('gstin', e.target.value.toUpperCase())} />
                </label>
              </div>
            </PfStepCard>

            {/* What is in the request */}
            <section aria-labelledby="qr-summary" className="pf-card flex flex-col gap-3.5 bg-[#FFF8EA] p-5 md:p-7">
              <h2 id="qr-summary" className="pf-h text-[24px] md:text-[28px]">
                In this request
              </h2>
              {selected.length === 0 ? (
                <p id="qr-items-error" role={errors.items ? 'alert' : undefined} className={errors.items ? 'pf-error m-0 text-[18px]' : 'm-0 text-[18px] font-semibold leading-[26px]'}>
                  {errors.items || 'Nothing picked yet. Pick from the list, or write what you need in the box.'}
                </p>
              ) : (
                <>
                  <ul className="m-0 flex list-none flex-col p-0">
                    {selected.map((p) => (
                      <li key={p.id} className="flex items-center gap-3 text-[18px] font-semibold">
                        <span className="min-w-0 flex-1 break-words">{p.name}</span>
                        <span className="flex-none font-bold">
                          {p.quantity} {plural(p.unit, p.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(({ [p.id]: _removed, ...rest }) => rest)}
                          aria-label={`Remove ${p.name}`}
                          className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[#14110F] hover:bg-[#FFE9A8]"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                          </svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-baseline justify-between gap-4 border-t-[3px] border-[#14110F] pt-3.5">
                    <span className="text-[18px] font-semibold">At regular price</span>
                    <span className="text-[24px] font-bold">{inr(listTotal)}</span>
                  </div>
                </>
              )}
            </section>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3.5">
                <PfButton type="submit" size="lg" arrow={!submitting} disabled={submitting} aria-busy={submitting} className="max-sm:w-full md:-rotate-1">
                  {submitting ? 'Sending…' : 'Send my request'}
                </PfButton>
                {requestSize && <span className="text-[19px] font-bold">{requestSize}</span>}
              </div>
              <p className="m-0 text-[17px] font-semibold text-[#4A453B]">You pay nothing now. We reply within one working day.</p>
            </div>
          </form>

          <aside className="pf-card flex min-w-0 flex-[1_1_280px] flex-col gap-5 bg-[#FFF1CF] p-5 md:max-w-[420px] md:p-7 lg:sticky lg:top-[104px] lg:rotate-[0.6deg]">
            <h2 className="pf-h text-[24px] md:text-[28px]">What happens next</h2>
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {NEXT_STEPS.map((text, i) => (
                <li key={text} className="flex items-start gap-3.5">
                  <span className="pf-h flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#14110F] text-[20px] text-[#FFF8EA]" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pt-1.5 text-[19px] font-semibold leading-[27px]">{text}</span>
                </li>
              ))}
            </ol>
            <span className="border-t-[3px] border-[#14110F] pt-4 text-[18px] font-semibold leading-[26px]">
              Asking is free. You pay only if you like the price.
            </span>
          </aside>
        </div>
      </PageBody>
    </>
  );
}
