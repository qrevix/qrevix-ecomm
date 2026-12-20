'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, ShoppingCart, Heart, Share2, ChevronRight, ChevronLeft, ShieldCheck, FileText, TrendingUp } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { NavbarClient as Navbar } from '@/components/storefront/navbar-client';
import { AnnouncementsBar } from '@/components/storefront/announcements-bar';
import { Footer } from '@/components/storefront/footer';
import { ProductCard } from '@/components/storefront/product-card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useCart } from '@/lib/cart-context';
import { activeTier, nextTier, nameToSlug, type EcommProduct, type EcommReview } from '@/lib/types';

interface ProductPageClientProps {
  product: EcommProduct;
  relatedProducts: EcommProduct[];
  initialReviews: EcommReview[];
}

export function ProductPageClient({ product, relatedProducts, initialReviews }: ProductPageClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user, isSignedIn } = useUser();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.variants.colors?.[0]?.name);
  const [selectedSize, setSelectedSize] = useState(product.variants.sizes?.[0]);
  const moq = Math.max(1, product.moq ?? 1);
  const unit = product.unit || 'piece';
  const unitLabel = (qty: number) =>
    qty === 1 ? unit : /(s|x|z|ch|sh)$/i.test(unit) ? `${unit}es` : `${unit}s`;
  const [quantity, setQuantity] = useState(moq);
  const [addedToCart, setAddedToCart] = useState(false);

  const [reviews, setReviews] = useState<EcommReview[]>(initialReviews);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [showCompactCta, setShowCompactCta] = useState(false);
  const desktopPriceRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : product.rating;
  const reviewCount = reviews.length || product.reviewCount;

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: product.price,
      originalPrice: product.price,
      priceTiers: product.priceTiers,
      image: product.images[0] || '',
      quantity,
      stock: product.stock,
      unit,
      moq,
      stepSize: product.stepSize,
      packSize: product.packSize,
      hsnCode: product.hsnCode,
      categoryName: product.categoryName,
      selectedColor,
      selectedSize,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const currentTier = activeTier(quantity, product.priceTiers);
  const upcomingTier = nextTier(quantity, product.priceTiers);
  const effectivePrice = currentTier ? currentTier.price : product.price;

  const backHref = product.categorySlug
    ? `/products?category=${product.categorySlug}`
    : product.categoryName
      ? `/products?category=${nameToSlug(product.categoryName)}`
      : '/products';

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  };

  useEffect(() => {
    const el = desktopPriceRef.current;
    if (!el) return;

    const mq = window.matchMedia('(min-width: 768px)');
    if (!mq.matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowCompactCta(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-88px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function goToImage(index: number) {
    if (index < 0 || index >= product.images.length) return;
    setSelectedImage(index);
  }

  function handleMobileSwipeStart(clientX: number) {
    touchStartX.current = clientX;
  }

  function handleMobileSwipeEnd(clientX: number) {
    if (product.images.length <= 1) return;
    const delta = touchStartX.current - clientX;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) {
      goToImage(Math.min(product.images.length - 1, selectedImage + 1));
    } else {
      goToImage(Math.max(0, selectedImage - 1));
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) return;
    setSubmittingReview(true);
    setReviewError('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewForm.rating,
          title: reviewForm.title,
          comment: reviewForm.comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || 'Failed to submit review');
      } else {
        setReviews((prev) => [data, ...prev]);
        setReviewSuccess(true);
        setReviewForm({ rating: 5, title: '', comment: '' });
      }
    } catch {
      setReviewError('Something went wrong. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
      <div className="min-h-screen bg-background">
      <div className="hidden md:block">
        <AnnouncementsBar />
      </div>
      <Navbar />

      {/* Mobile hero — swipeable image carousel */}
      <div className="relative md:hidden">
        <div
          className="relative aspect-square w-full overflow-hidden bg-tint-sky"
          onTouchStart={(e) => handleMobileSwipeStart(e.touches[0].clientX)}
          onTouchEnd={(e) => handleMobileSwipeEnd(e.changedTouches[0].clientX)}
        >
          {product.images.length > 0 ? (
            <div
              className="flex h-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${selectedImage * 100}%)` }}
            >
              {product.images.map((image, idx) => (
                <div key={`${image}-${idx}`} className="relative aspect-square w-full shrink-0">
                  <Image
                    src={image}
                    alt={`${product.name} — image ${idx + 1}`}
                    fill
                    className="object-cover object-center"
                    sizes="100vw"
                    priority={idx === 0}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/25 via-transparent to-black/10" />

          <div className="absolute inset-x-0 top-0 z-20 flex items-center px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.12)] transition-transform active:scale-95"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" strokeWidth={2.5} />
            </button>
          </div>

          {product.newArrival && (
            <Badge className="absolute left-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] rounded-full bg-primary text-primary-foreground hover:bg-primary">
              New
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="absolute right-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] rounded-[6px] bg-turmeric-100 text-turmeric-800 hover:bg-turmeric-100">
              -{discount}%
            </Badge>
          )}

          {product.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  aria-current={selectedImage === idx ? 'true' : undefined}
                  onClick={() => goToImage(idx)}
                  className="flex h-8 w-8 items-center justify-center"
                >
                  <span
                    className={`block rounded-full transition-all ${
                      selectedImage === idx
                        ? 'h-1.5 w-5 bg-foreground/85'
                        : 'h-1.5 w-1.5 bg-white/80'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-4 md:px-6 md:py-6 md:pb-16">
        <nav aria-label="Breadcrumb" className="mb-3 hidden items-center gap-1.5 overflow-x-auto text-[13px] text-muted-foreground md:mb-6 md:flex">
          <Link href="/" className="shrink-0 hover:text-foreground hover:underline">Home</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href={backHref} className="shrink-0 hover:text-foreground hover:underline">
            {product.categoryName || 'Products'}
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="truncate font-medium text-foreground">{product.name}</span>
        </nav>

        <div className="md:flex md:items-start md:gap-8 lg:gap-12">
          {/* Desktop — sticky image column (only right side scrolls) */}
          <aside className="hidden md:sticky md:top-[80px] md:z-10 md:block md:w-full md:max-w-[560px] md:shrink-0 md:self-start">
            <div className="flex gap-3 lg:gap-4">
              {product.images.length > 1 && (
                <div className="flex w-16 shrink-0 flex-col gap-2 lg:w-[72px]">
                  {product.images.map((image, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`relative aspect-square overflow-hidden rounded-[14px] border-2 bg-tint-sky transition-colors ${
                        selectedImage === idx
                          ? 'border-ink-900'
                          : 'border-transparent hover:border-input'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="72px"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="relative aspect-square w-full max-w-[420px] overflow-hidden rounded-q-xl bg-tint-sky lg:max-w-[480px]">
                  {product.images.length > 0 ? (
                    <Image
                      src={product.images[selectedImage]}
                      alt={product.name}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 40vw, 480px"
                      priority
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      No image
                    </div>
                  )}
                </div>

                {/* Left CTA — full button initially; compact price + qty + button on scroll */}
                <div className="relative mt-4 min-h-12 w-full max-w-[480px]">
                  <div
                    className={`transition-all duration-300 ease-in-out ${
                      showCompactCta
                        ? 'translate-y-0 opacity-100'
                        : 'pointer-events-none absolute opacity-0'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="qx-price shrink-0 text-xl text-foreground lg:text-2xl">
                        ₹{effectivePrice.toLocaleString('en-IN')}
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        <div className="inline-flex h-10 items-center rounded-full bg-ink-900 p-0.5 text-bone tabular-nums">
                          <button
                            type="button"
                            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold hover:bg-ink-600 disabled:opacity-40"
                            onClick={() => setQuantity(Math.max(moq, quantity - 1))}
                            disabled={quantity <= moq}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="min-w-[1.75rem] text-center text-xs font-bold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold hover:bg-ink-600 disabled:opacity-40"
                            onClick={() =>
                              setQuantity(Math.min(product.stock || 99, quantity + 1))
                            }
                            disabled={product.stock > 0 && quantity >= product.stock}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="qx-cta h-10 px-5 text-sm focus-visible:outline-none focus-visible:shadow-q-focus"
                          onClick={handleAddToCart}
                          disabled={product.stock === 0}
                        >
                          {addedToCart ? 'Added' : product.stock === 0 ? 'Out of stock' : 'Add to order'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`transition-all duration-300 ease-in-out ${
                      showCompactCta
                        ? 'pointer-events-none absolute opacity-0'
                        : 'translate-y-0 opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      className="qx-cta h-[52px] w-full text-base focus-visible:outline-none focus-visible:shadow-q-focus"
                      onClick={handleAddToCart}
                      disabled={product.stock === 0}
                    >
                      {addedToCart
                        ? 'Added to order'
                        : product.stock === 0
                          ? 'Out of stock'
                          : `Add to order · ₹${(effectivePrice * quantity).toLocaleString('en-IN')}`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Details — scrollable right column */}
          <div className="min-w-0 flex-1 space-y-3 lg:space-y-5">
            <div>
              {product.categoryName && (
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground md:hidden">
                  {product.categoryName}
                </p>
              )}
              {product.categoryName && (
                <Link
                  href={backHref}
                  className="mb-2 hidden text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground md:inline-block"
                >
                  {product.categoryName} ›
                </Link>
              )}
              <div className="flex items-start justify-between gap-3">
                <h1 className="mb-1 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] md:text-[32px] md:leading-[38px] lg:text-[36px] lg:leading-[42px]">
                  {product.name}
                </h1>
                <button
                  type="button"
                  className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-foreground shadow-q-sm hover:bg-ink-50 md:inline-flex"
                  onClick={async () => {
                    const url = window.location.href;
                    if (navigator.share) {
                      await navigator.share({ title: product.name, url });
                    } else {
                      await navigator.clipboard.writeText(url);
                      toast.success('Link copied to clipboard');
                    }
                  }}
                  aria-label="Share product"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 lg:gap-3">
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 lg:h-5 lg:w-5 ${
                          i < Math.floor(avgRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted-foreground/60'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium lg:text-base">
                    {avgRating > 0 ? avgRating.toFixed(1) : 'No ratings yet'}
                  </span>
                  {reviewCount > 0 && (
                    <span className="text-xs text-muted-foreground lg:text-base">
                      ({reviewCount})
                    </span>
                  )}
                </div>
                {product.bestseller && (
                  <Badge variant="secondary">Bestseller</Badge>
                )}
              </div>
            </div>

            {/* Desktop price — right side (no add to cart here) */}
            <div
              ref={desktopPriceRef}
              className={`hidden overflow-hidden transition-all duration-300 ease-in-out md:block ${
                showCompactCta ? 'max-h-0 opacity-0' : 'max-h-[420px] opacity-100'
              }`}
            >
              <div className="space-y-4 pb-1">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="flex items-baseline gap-2">
                    <span className="qx-price text-[36px] leading-10 text-foreground">
                      ₹{effectivePrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[15px] text-muted-foreground">/ {unit}</span>
                  </span>
                  <div className="inline-flex h-11 items-center rounded-full bg-ink-900 p-0.5 text-bone tabular-nums">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Decrease quantity"
                      className="h-10 w-10 rounded-full text-bone hover:bg-ink-600 hover:text-bone"
                      onClick={() => setQuantity(Math.max(moq, quantity - 1))}
                      disabled={quantity <= moq}
                    >
                      -
                    </Button>
                    <span className="min-w-[2.5rem] text-center text-sm font-bold tabular-nums">
                      {quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-none"
                      onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                      disabled={product.stock > 0 && quantity >= product.stock}
                    >
                      +
                    </Button>
                  </div>
                  {moq > 1 && (
                    <span className="text-sm text-muted-foreground">Min. order {moq} {unitLabel(moq)}</span>
                  )}
                </div>

                {(product.compareAtPrice || (currentTier && product.price > currentTier.price)) && (
                  <div className="text-sm text-muted-foreground">
                    <span className="line-through tabular-nums">
                      MRP ₹{(product.compareAtPrice || product.price).toLocaleString('en-IN')}
                    </span>
                    {discount > 0 && (
                      <span className="ml-2 font-semibold text-turmeric-800">
                        ₹{((product.compareAtPrice || product.price) - effectivePrice).toLocaleString('en-IN')} OFF
                      </span>
                    )}
                  </div>
                )}

              {product.packSize?.label && (
                <p className="text-sm font-medium text-muted-foreground">
                  Net Qty: {product.packSize.label}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3.5 py-2 text-[13px] font-medium text-foreground">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Same-day delivery
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3.5 py-2 text-[13px] font-medium text-foreground">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  GST invoice on request
                </span>
              </div>
              </div>
            </div>

            <div className="space-y-1 md:hidden">
              <div className="flex flex-wrap items-baseline gap-2 tabular-nums lg:gap-3">
                <span className="font-display text-2xl font-bold text-foreground lg:text-3xl">
                  ₹{effectivePrice.toLocaleString('en-IN')}
                  <span className="ml-0.5 text-sm font-medium text-muted-foreground lg:ml-1 lg:text-base">
                    /{unit}
                  </span>
                </span>
                {currentTier && product.price > currentTier.price && (
                  <span className="text-sm text-muted-foreground line-through lg:text-xl">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                )}
                {!currentTier && product.compareAtPrice && (
                  <span className="text-sm text-muted-foreground line-through lg:text-xl">
                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {discount > 0 && (
                  <span className="rounded-[6px] bg-turmeric-100 px-1.5 py-0.5 text-[10px] font-bold text-turmeric-800 lg:hidden">
                    {discount}% OFF
                  </span>
                )}
              </div>
              {product.packSize?.label && (
                <p className="text-xs font-semibold text-muted-foreground lg:text-sm">
                  {product.packSize.label}
                </p>
              )}
              {moq > 1 && (
                <p className="text-xs font-medium text-muted-foreground lg:hidden">
                  Min order: {moq}
                </p>
              )}
              {currentTier && (
                <p className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2.5 py-1 text-xs font-semibold text-success-800">
                  <TrendingUp className="h-3 w-3" />
                  {currentTier.minQty}+ {unit} tier unlocked
                </p>
              )}
              {!currentTier && upcomingTier && (
                <p className="inline-flex items-center gap-1 rounded-full bg-turmeric-100 px-2.5 py-1 text-xs font-semibold text-turmeric-800">
                  <TrendingUp className="h-3 w-3" />
                  Buy {upcomingTier.minQty}+ {unit} at ₹{upcomingTier.price}/{unit}
                </p>
              )}
            </div>

            {product.priceTiers && product.priceTiers.length > 0 && (
              <details className="overflow-hidden rounded-q-lg bg-white shadow-q-sm md:hidden">
                <summary className="cursor-pointer bg-turmeric-100 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-turmeric-800">
                  Bulk pricing
                </summary>
                <div className="px-4 pb-3 pt-1">
                  <table className="w-full text-xs tabular-nums">
                    <thead>
                      <tr className="text-left text-muted-foreground">
                        <th className="pb-1 font-medium">Qty</th>
                        <th className="pb-1 font-medium">Price/{unit}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={!currentTier ? 'font-semibold text-foreground bg-turmeric-50' : ''}>
                        <td className="py-1">
                          {moq}–{product.priceTiers[0].minQty - 1} {unit}
                        </td>
                        <td className="py-1">₹{product.price}</td>
                      </tr>
                      {product.priceTiers
                        .slice()
                        .sort((a, b) => a.minQty - b.minQty)
                        .map((t, i, arr) => {
                          const upper = arr[i + 1]?.minQty;
                          const isActive = currentTier?.minQty === t.minQty;
                          return (
                            <tr
                              key={t.minQty}
                              className={isActive ? 'font-semibold text-foreground bg-turmeric-50' : ''}
                            >
                              <td className="py-1">
                                {t.minQty}{upper ? `–${upper - 1}` : '+'} {unit}
                              </td>
                              <td className="py-1">₹{t.price}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </details>
            )}

            {product.priceTiers && product.priceTiers.length > 0 && (
              <div className="hidden max-w-xl overflow-hidden rounded-q-lg bg-white shadow-q-sm md:block">
                <div className="flex items-center justify-between bg-turmeric-100 px-[18px] py-3.5 text-turmeric-800">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em]">Bulk price</p>
                  <p className="text-[13px]">Applied in your cart</p>
                </div>
                <table className="w-full text-[15px] tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-[18px] [&_td]:py-3.5 [&_td:last-child]:text-right [&_th]:px-[18px] [&_th]:pt-3 [&_th:last-child]:text-right">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      <th className="pb-1 font-medium">Quantity</th>
                      <th className="pb-1 font-medium">Price per {unit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className={!currentTier ? 'font-semibold text-foreground bg-turmeric-50' : ''}>
                      <td className="py-1">
                        {moq}–{product.priceTiers[0].minQty - 1} {unit}
                      </td>
                      <td className="py-1">₹{product.price}</td>
                    </tr>
                    {product.priceTiers
                      .slice()
                      .sort((a, b) => a.minQty - b.minQty)
                      .map((t, i, arr) => {
                        const upper = arr[i + 1]?.minQty;
                        const isActive = currentTier?.minQty === t.minQty;
                        return (
                          <tr
                            key={t.minQty}
                            className={isActive ? 'font-semibold text-foreground bg-turmeric-50' : ''}
                          >
                            <td className="py-1">
                              {t.minQty}{upper ? `–${upper - 1}` : '+'} {unit}
                            </td>
                            <td className="py-1">₹{t.price}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="hidden flex-wrap items-center gap-2 text-xs text-muted-foreground lg:flex">
              {product.warrantyMonths && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5">
                  {product.warrantyMonths}-month warranty
                </span>
              )}
            </div>

            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground md:line-clamp-4 lg:text-[15px]">
              {product.description}
            </p>

            {/* Desktop highlights */}
            <div className="hidden rounded-q-lg bg-white p-6 shadow-q-sm md:block">
              <h3 className="mb-2 font-display text-xl font-semibold text-foreground">About this product</h3>
              <dl className="space-y-0 text-sm">
                {product.brand && (
                  <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3">
                    <dt className="text-muted-foreground">Brand</dt>
                    <dd className="font-medium text-foreground">{product.brand}</dd>
                  </div>
                )}
                {product.categoryName && (
                  <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="font-medium text-foreground">{product.categoryName}</dd>
                  </div>
                )}
                {product.packSize?.label && (
                  <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3">
                    <dt className="text-muted-foreground">Net Qty</dt>
                    <dd className="font-medium text-foreground">{product.packSize.label}</dd>
                  </div>
                )}
                {product.grade && (
                  <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3">
                    <dt className="text-muted-foreground">Grade</dt>
                    <dd className="font-medium text-foreground">{product.grade}</dd>
                  </div>
                )}
                {product.origin && (
                  <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3">
                    <dt className="text-muted-foreground">Origin</dt>
                    <dd className="font-medium text-foreground">{product.origin}</dd>
                  </div>
                )}
                {Object.entries(product.specs).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-[140px_1fr] gap-4 border-b border-border/40 py-3 last:border-0"
                  >
                    <dt className="text-muted-foreground">{key}</dt>
                    <dd className="font-medium text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hidden space-y-4">
              {product.variants.colors && product.variants.colors.length > 0 && (
                <div>
                  <label className="mb-3 block text-sm font-semibold">
                    Color: {selectedColor}
                  </label>
                  <div className="flex gap-3">
                    {product.variants.colors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        className={`h-10 w-10 rounded-full border-2 transition-all ${
                          selectedColor === color.name
                            ? 'border-black ring-2 ring-black ring-offset-2'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {product.variants.sizes && product.variants.sizes.length > 0 && (
                <div>
                  <label className="mb-3 block text-sm font-semibold">Size</label>
                  <div className="flex gap-2">
                    {product.variants.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-lg border-2 px-6 py-2 text-sm font-medium transition-all ${
                          selectedSize === size
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-3 block text-sm font-semibold">
                  Quantity {unit !== 'piece' && <span className="text-muted-foreground font-normal">({unitLabel(quantity)})</span>}
                </label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(moq, quantity - 1))}
                    disabled={quantity <= moq}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                  >
                    +
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {product.stock > 0 ? `${product.stock} ${unitLabel(product.stock)} available` : 'Out of stock'}
                  </span>
                </div>
                {moq > 1 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Min. order: {moq} {unitLabel(moq)}
                  </p>
                )}
              </div>
            </div>

            <div className="hidden">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                {addedToCart
                  ? 'Added to basket'
                  : product.stock === 0
                  ? 'Out of stock'
                  : 'Add to basket'}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={async () => {
                  if (!isSignedIn) {
                    toast('Sign in to save items to your lists');
                    return;
                  }
                  try {
                    const listsRes = await fetch('/api/saved-lists');
                    const lists = await listsRes.json();
                    let listId: string;
                    if (lists.length > 0) {
                      listId = lists[0].id;
                    } else {
                      const createRes = await fetch('/api/saved-lists', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: 'My Wishlist' }),
                      });
                      const newList = await createRes.json();
                      listId = newList.id;
                    }
                    await fetch(`/api/saved-lists/${listId}/items`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        productId: product.id,
                        productName: product.name,
                        slug: product.slug,
                        image: product.images[0] || '',
                        unit: product.unit,
                        qty: product.moq || 1,
                        price: product.price,
                      }),
                    });
                    toast.success('Added to your saved list');
                  } catch {
                    toast.error('Could not save item');
                  }
                }}
              >
                <Heart className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={async () => {
                  const url = window.location.href;
                  if (navigator.share) {
                    await navigator.share({ title: product.name, url });
                  } else {
                    await navigator.clipboard.writeText(url);
                    toast.success('Link copied to clipboard');
                  }
                }}
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            <div className="hidden space-y-2 border-t pt-6 lg:block">
              {product.sku && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">SKU:</span>
                  <span className="font-medium">{product.sku}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Availability:</span>
                <span className={product.stock > 0 ? 'font-medium text-success-500' : 'font-medium text-destructive'}>
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
              {product.categoryName && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Category:</span>
                  <span className="font-medium">{product.categoryName}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs — mobile only */}
        <div className="mt-8 md:hidden lg:mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid h-9 w-full grid-cols-3 text-xs lg:h-10 lg:max-w-2xl lg:text-sm">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="specs">Details</TabsTrigger>
              <TabsTrigger value="reviews">
                Reviews ({reviewCount})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-8">
              <div className="prose max-w-none">
                <h3 className="mb-4 font-display text-2xl font-bold">About this product</h3>
                <p className="leading-relaxed text-muted-foreground">{product.description}</p>
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  Sourced from verified suppliers and checked before dispatch, with
                  same-day delivery in Hyderabad.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="specs" className="mt-8">
              <div className="max-w-2xl">
                <h3 className="mb-6 font-display text-2xl font-bold">Details</h3>
                {Object.keys(product.specs).length > 0 ? (
                  <dl className="divide-y">
                    {Object.entries(product.specs).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-4">
                        <dt className="font-medium text-foreground">{key}</dt>
                        <dd className="text-muted-foreground">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-muted-foreground">No specifications available.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-8">
              <div className="space-y-8 max-w-3xl">
                <h3 className="text-2xl font-bold">Customer Reviews</h3>

                {/* Review form */}
                {isSignedIn ? (
                  <div className="rounded-lg border p-6">
                    <h4 className="mb-4 font-semibold text-lg">Write a Review</h4>
                    {reviewSuccess ? (
                      <p className="font-medium text-success-800">
                        Thank you for your review!
                      </p>
                    ) : (
                      <form onSubmit={handleSubmitReview} className="space-y-4">
                        <div>
                          <Label className="mb-2 block text-sm font-medium">Rating</Label>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                              >
                                <Star
                                  className={`h-7 w-7 transition-colors ${
                                    star <= reviewForm.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground/60 hover:text-yellow-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="review-title" className="mb-2 block text-sm font-medium">
                            Title
                          </Label>
                          <Input
                            id="review-title"
                            placeholder="Summarize your experience"
                            value={reviewForm.title}
                            onChange={(e) =>
                              setReviewForm((f) => ({ ...f, title: e.target.value }))
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="review-comment" className="mb-2 block text-sm font-medium">
                            Review
                          </Label>
                          <Textarea
                            id="review-comment"
                            placeholder="Share your experience with this product..."
                            rows={4}
                            value={reviewForm.comment}
                            onChange={(e) =>
                              setReviewForm((f) => ({ ...f, comment: e.target.value }))
                            }
                          />
                        </div>
                        {reviewError && (
                          <p className="text-sm text-red-500">{reviewError}</p>
                        )}
                        <Button type="submit" disabled={submittingReview}>
                          {submittingReview ? 'Submitting...' : 'Submit Review'}
                        </Button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg border bg-secondary/40 p-6 text-center">
                    <p className="text-muted-foreground mb-3">Sign in to write a review</p>
                    <Button asChild variant="outline">
                      <Link href="/sign-in">Sign In</Link>
                    </Button>
                  </div>
                )}

                {/* Reviews list */}
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">
                    No reviews yet. Be the first to review this product!
                  </p>
                ) : (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-6 last:border-0">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground/60'
                                  }`}
                                />
                              ))}
                            </div>
                            {review.verifiedPurchase && (
                              <Badge variant="secondary" className="text-xs">
                                Verified Purchase
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.title && (
                          <h4 className="mb-1 font-semibold">{review.title}</h4>
                        )}
                        {review.comment && (
                          <p className="mb-2 text-muted-foreground">{review.comment}</p>
                        )}
                        <p className="text-sm font-medium">{review.userName}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div className="mt-10 lg:mt-24">
            <h2 className="mb-4 font-display text-lg font-semibold tracking-[-0.01em] lg:mb-6 lg:text-[28px] lg:leading-[34px]">
              You may also like
            </h2>
            <div className="product-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky add bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 rounded-t-q-xl bg-white px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-q-nav md:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2">
          <div className="flex h-11 shrink-0 items-center rounded-full bg-ink-900 p-0.5 text-bone">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Decrease quantity"
              className="h-10 w-10 rounded-full text-bone hover:bg-ink-600 hover:text-bone"
              onClick={() => setQuantity(Math.max(moq, quantity - 1))}
              disabled={quantity <= moq}
            >
              -
            </Button>
            <span className="min-w-[2rem] text-center text-sm font-bold tabular-nums">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-8"
              onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
              disabled={product.stock > 0 && quantity >= product.stock}
            >
              +
            </Button>
          </div>
          <button
            type="button"
            className="qx-cta h-[52px] flex-1 text-base focus-visible:outline-none focus-visible:shadow-q-focus"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {addedToCart
              ? 'Added'
              : product.stock === 0
                ? 'Out of stock'
                : `Add to order · ₹${(effectivePrice * quantity).toLocaleString('en-IN')}`}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
