'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { TiltedWords } from '@/components/storefront/playful/playful-shell';
import { PfButton, PfChip, PfLinkButton, PfStepper, pluralUnit, rupees } from '@/components/storefront/playful/ui';
import { ShopProductRow } from '@/components/storefront/playful/shop-product-card';
import { useCart } from '@/lib/cart-context';
import { activeTier, nextTier, nameToSlug, type EcommProduct, type EcommReview } from '@/lib/types';

interface ProductPageClientProps {
  product: EcommProduct;
  relatedProducts: EcommProduct[];
  initialReviews: EcommReview[];
}

function Stars({ value, size = 22 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          strokeWidth={2.4}
          className={i < Math.floor(value) ? 'fill-[#FFC21A] text-[#052624]' : 'fill-white text-[#052624]'}
        />
      ))}
    </span>
  );
}

export function ProductPageClient({ product, relatedProducts, initialReviews }: ProductPageClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isSignedIn } = useUser();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor] = useState(product.variants.colors?.[0]?.name);
  const [selectedSize] = useState(product.variants.sizes?.[0]);
  const moq = Math.max(1, product.moq ?? 1);
  const stepSize = Math.max(1, product.stepSize ?? 1);
  const unit = product.unit || 'piece';
  const maxQty = product.stock || 99;
  const soldOut = product.stock === 0;
  const [quantity, setQuantity] = useState(moq);
  const [addedToCart, setAddedToCart] = useState(false);

  const [reviews, setReviews] = useState<EcommReview[]>(initialReviews);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const touchStartX = useRef(0);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : product.rating;
  const reviewCount = reviews.length || product.reviewCount;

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
  const mrp = product.compareAtPrice && product.compareAtPrice > effectivePrice ? product.compareAtPrice : product.price;
  const saving = mrp > effectivePrice ? mrp - effectivePrice : 0;

  const sortedTiers = (product.priceTiers ?? []).slice().sort((a, b) => a.minQty - b.minQty);
  const tierRows: { lo: number; hi?: number; price: number; active: boolean }[] = [];
  if (sortedTiers.length > 0) {
    if (sortedTiers[0].minQty > moq) {
      tierRows.push({ lo: moq, hi: sortedTiers[0].minQty - 1, price: product.price, active: !currentTier });
    }
    sortedTiers.forEach((t, i) => {
      const upper = sortedTiers[i + 1]?.minQty;
      tierRows.push({
        lo: t.minQty,
        hi: upper ? upper - 1 : undefined,
        price: t.price,
        active: currentTier?.minQty === t.minQty,
      });
    });
  }

  function tierLabel(lo: number, hi?: number) {
    if (hi === undefined) return `${lo} ${pluralUnit(unit, lo)} or more`;
    if (hi <= lo) return `${lo} ${pluralUnit(unit, lo)}`;
    return `${lo} to ${hi} ${pluralUnit(unit, hi)}`;
  }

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

  function goToImage(index: number) {
    if (index < 0 || index >= product.images.length) return;
    setSelectedImage(index);
  }

  function handleSwipeEnd(clientX: number) {
    if (product.images.length <= 1) return;
    const delta = touchStartX.current - clientX;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) {
      goToImage(Math.min(product.images.length - 1, selectedImage + 1));
    } else {
      goToImage(Math.max(0, selectedImage - 1));
    }
  }

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied');
      }
    } catch {
      // The person closed the share sheet. Nothing to do.
    }
  };

  const handleSave = async () => {
    if (!isSignedIn) {
      toast('Sign in to save things to your list');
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
      toast.success('Saved to your list');
    } catch {
      toast.error('Could not save this');
    }
  };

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
        setReviewError(data.error || 'Could not send your review');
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

  const details: [string, string][] = [];
  if (product.brand) details.push(['Brand', product.brand]);
  if (product.categoryName) details.push(['Type', product.categoryName]);
  if (product.packSize?.label) details.push(['In one pack', product.packSize.label]);
  if (product.grade) details.push(['Grade', product.grade]);
  if (product.origin) details.push(['Comes from', product.origin]);
  if (product.warrantyMonths) details.push(['Warranty', `${product.warrantyMonths} months`]);
  Object.entries(product.specs).forEach(([k, v]) => details.push([k, v]));
  if (product.sku) details.push(['Item code', product.sku]);

  const hasImages = product.images.length > 0;

  return (
    <>
      <section className="box-border bg-[#FFFCF4] px-5 pb-14 pt-[116px] md:px-16 md:pb-[72px] md:pt-[136px]">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <button type="button" onClick={handleBack} className="pf-link inline-flex min-h-[44px] items-center text-[17px] uppercase tracking-[0.04em] md:hidden">
              &larr; Back
            </button>
            <nav aria-label="You are here" className="min-w-0 text-[17px] font-bold uppercase tracking-[0.04em]">
              <ol className="m-0 flex list-none flex-wrap items-center gap-x-2.5 p-0">
                <li>
                  <Link href="/products" className="pf-link inline-flex min-h-[44px] items-center">
                    Shop
                  </Link>
                </li>
                {product.categoryName && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li>
                      <Link href={backHref} className="pf-link inline-flex min-h-[44px] items-center">
                        {product.categoryName}
                      </Link>
                    </li>
                  </>
                )}
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="min-w-0 break-words">
                  {product.name}
                </li>
              </ol>
            </nav>
          </div>

          <div className="mt-7 flex flex-wrap items-start gap-x-[72px] gap-y-12 md:mt-9">
            {/* Picture */}
            <div className="mx-auto w-full min-w-0 max-w-[480px] flex-[0_1_480px] pr-3 pt-5 sm:pr-0 sm:pt-0">
              <div
                className="relative -rotate-[1.5deg] border-[3px] border-[#052624] bg-white p-3 shadow-[8px_8px_0_#052624] sm:p-4 sm:shadow-[12px_12px_0_#052624]"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => handleSwipeEnd(e.changedTouches[0].clientX)}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#FBF0D8]">
                  {hasImages ? (
                    <Image
                      key={selectedImage}
                      src={product.images[selectedImage]}
                      alt={
                        product.images.length > 1
                          ? `${product.name}, picture ${selectedImage + 1} of ${product.images.length}`
                          : product.name
                      }
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 768px) 90vw, 480px"
                      priority
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6 text-center text-[20px] font-bold">
                      {product.name}
                    </div>
                  )}
                  <div className="absolute left-2 top-2 flex flex-col items-start gap-2">
                    {product.newArrival && <PfChip bg="#FFFFFF">New</PfChip>}
                    {saving > 0 && <PfChip>Save {rupees(saving)}</PfChip>}
                  </div>
                </div>
                <div className="absolute -right-3 -top-7 flex h-[92px] w-[92px] rotate-[8deg] flex-col items-center justify-center rounded-full border-[3px] border-[#052624] bg-[#FFC21A] text-[#052624] sm:-right-[34px] sm:-top-[34px] sm:h-[108px] sm:w-[108px]">
                  <span className="pf-h text-[36px] leading-9 sm:text-[42px] sm:leading-10">{moq}</span>
                  <span className="text-[12px] font-bold uppercase tracking-[0.06em] sm:text-[13px]">{unit} min</span>
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {product.images.map((image, idx) => (
                    <button
                      key={`${image}-${idx}`}
                      type="button"
                      onClick={() => goToImage(idx)}
                      aria-label={`Show picture ${idx + 1}`}
                      aria-current={selectedImage === idx ? 'true' : undefined}
                      className={`pf-thumb relative h-16 w-16 cursor-pointer overflow-hidden p-0 transition-transform ${
                        selectedImage === idx ? '-translate-y-1 shadow-[4px_4px_0_#052624]' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <Image src={image} alt="" fill className="object-cover" sizes="64px" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Buy box */}
            <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-[22px]">
              <h1 className="pf-h break-words text-[clamp(36px,5vw,72px)] leading-none">
                <TiltedWords text={product.name} />
              </h1>

              <a href="#reviews" className="inline-flex min-h-[44px] flex-wrap items-center gap-2.5 self-start text-[18px] font-bold text-[#052624] no-underline">
                <Stars value={avgRating} />
                <span className="underline underline-offset-[5px]">
                  {avgRating > 0
                    ? `${avgRating.toFixed(1)} out of 5${reviewCount > 0 ? ` (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})` : ''}`
                    : 'No reviews yet'}
                </span>
              </a>

              <div className="flex flex-wrap gap-2.5">
                <PfChip bg="#B4D8D1">Comes today</PfChip>
                <PfChip bg="#E0F0EC">GST bill</PfChip>
                <PfChip bg="#FFF6E2">Sold by the {unit}</PfChip>
                {product.bestseller && <PfChip bg="#FFFFFF">Bestseller</PfChip>}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="pf-h text-[44px] leading-none sm:text-[56px]">{rupees(effectivePrice)}</span>
                  <span className="text-[22px] font-bold uppercase">a {unit}</span>
                </div>
                {saving > 0 && (
                  <p className="m-0 text-[18px] font-semibold">
                    <span className="text-[#4F6865] line-through">
                      <span className="sr-only">Was </span>
                      {rupees(mrp)}
                    </span>{' '}
                    <span className="font-bold text-[#0D5E5B]">You save {rupees(saving)} a {unit}</span>
                  </p>
                )}
                {product.packSize?.label && (
                  <p className="m-0 text-[18px] font-semibold">In one {unit}: {product.packSize.label}</p>
                )}
              </div>

              {tierRows.length > 0 && (
                <div>
                  <h2 className="pf-h mb-2.5 text-[24px]">Buy more. Pay less.</h2>
                  <ul className="m-0 list-none overflow-hidden rounded-[14px] border-[3px] border-[#052624] bg-white p-0">
                    {tierRows.map((row, i) => (
                      <li
                        key={row.lo}
                        aria-current={row.active ? 'true' : undefined}
                        className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5 px-[18px] py-3.5 text-[18px] font-bold sm:text-[20px] ${
                          i < tierRows.length - 1 ? 'border-0 border-b-2 border-solid border-[#D3DDD5]' : ''
                        }`}
                        style={{ background: row.active ? '#FFC21A' : 'transparent' }}
                      >
                        <span>
                          {tierLabel(row.lo, row.hi)}
                          {row.active && <span className="sr-only"> (your price now)</span>}
                        </span>
                        <span>
                          {rupees(row.price)} a {unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="m-0 mt-2.5 text-[17px] font-semibold" aria-live="polite">
                    {upcomingTier && !soldOut
                      ? `Add ${upcomingTier.minQty - quantity} more and pay ${rupees(upcomingTier.price)} a ${unit}.`
                      : 'The lower price is added in your bag by itself.'}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-[18px] gap-y-3.5">
                <span className="text-[20px] font-bold">How many {pluralUnit(unit, 2)}?</span>
                <PfStepper
                  value={quantity}
                  unit={unit}
                  onDecrease={() => setQuantity(Math.max(moq, quantity - stepSize))}
                  onIncrease={() => setQuantity(Math.min(maxQty, quantity + stepSize))}
                  canDecrease={quantity > moq}
                  canIncrease={!soldOut && quantity + stepSize <= maxQty}
                />
                <span className="ml-auto text-[22px] font-bold">Total: {rupees(effectivePrice * quantity)}</span>
              </div>

              <p className={`m-0 -mt-2 text-[17px] font-bold ${soldOut ? 'text-[#052624]' : 'text-[#0D5E5B]'}`}>
                {soldOut
                  ? 'Sold out right now.'
                  : 'In stock.'}
                {moq > 1 && (
                  <span className="text-[#052624]"> You need at least {moq} {pluralUnit(unit, moq)} to order.</span>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3.5">
                <PfButton
                  size="lg"
                  arrow={!soldOut && !addedToCart}
                  onClick={handleAddToCart}
                  disabled={soldOut}
                  className="flex-[1_1_260px] -rotate-1"
                >
                  {addedToCart ? 'Added to bag' : soldOut ? 'Sold out' : 'Add to bag'}
                </PfButton>
                <Link href="/quotes/new" className="pf-link inline-flex min-h-[44px] items-center text-[20px]">
                  Ask for a bulk price
                </Link>
              </div>
              <span role="status" className="sr-only">
                {addedToCart ? `${quantity} ${pluralUnit(unit, quantity)} added to your bag` : ''}
              </span>

              <div className="flex flex-wrap gap-x-7 gap-y-1">
                <button type="button" onClick={handleSave} className="pf-link inline-flex min-h-[44px] items-center text-[18px]">
                  Save to my list
                </button>
                <button type="button" onClick={handleShare} className="pf-link inline-flex min-h-[44px] items-center text-[18px]">
                  Share this
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="box-border bg-[#FFFCF4] px-5 pb-20 md:px-16 md:pb-24">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-14">
          <div className="flex flex-wrap gap-7">
            <div className="pf-card flex flex-[1_1_280px] -rotate-[0.6deg] flex-col gap-2.5 px-7 py-[26px]" style={{ background: '#E0F0EC' }}>
              <h2 className="pf-h text-[26px]">Comes today</h2>
              <p className="m-0 text-[19px] font-semibold leading-[27px]">
                Order now and we bring it to your shop or home in Hyderabad the same day.
              </p>
            </div>
            <div className="pf-card pf-on-yellow flex flex-[1_1_280px] rotate-[0.5deg] flex-col gap-2.5 px-7 py-[26px]" style={{ background: '#FFC21A' }}>
              <h2 className="pf-h text-[26px]">GST bill</h2>
              <p className="m-0 text-[19px] font-semibold leading-[27px]">
                Add your GST number once. It prints on every bill.
              </p>
            </div>
            <div className="pf-card flex flex-[1_1_280px] -rotate-[0.4deg] flex-col gap-2.5 px-7 py-[26px]" style={{ background: '#FBF0D8' }}>
              <h2 className="pf-h text-[26px]">
                {moq > 1 ? `Minimum ${moq} ${pluralUnit(unit, moq)}` : `Sold by the ${unit}`}
              </h2>
              <p className="m-0 text-[19px] font-semibold leading-[27px]">
                {moq > 1
                  ? `We sell by the full ${unit}. You need at least ${moq} ${pluralUnit(unit, moq)} to order.`
                  : `We sell by the full ${unit}. You can start with just one.`}
              </p>
            </div>
          </div>

          {(product.description || details.length > 0) && (
            <div className="flex flex-col gap-6">
              <h2 className="pf-h text-[clamp(28px,3vw,40px)]">About this</h2>
              <div className="flex flex-wrap items-start gap-x-12 gap-y-7">
                {product.description && (
                  <p className="m-0 min-w-0 flex-[1_1_420px] whitespace-pre-line text-[19px] font-semibold leading-[29px]">
                    {product.description}
                  </p>
                )}
                {details.length > 0 && (
                  <dl className="m-0 min-w-0 flex-[1_1_380px] overflow-hidden rounded-[14px] border-[3px] border-[#052624] bg-white">
                    {details.map(([key, value], i) => (
                      <div
                        key={`${key}-${i}`}
                        className={`flex flex-wrap justify-between gap-x-6 gap-y-0.5 px-[18px] py-3 text-[18px] ${
                          i < details.length - 1 ? 'border-0 border-b-2 border-solid border-[#D3DDD5]' : ''
                        }`}
                      >
                        <dt className="font-semibold">{key}</dt>
                        <dd className="m-0 min-w-0 break-words text-right font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          )}

          <div id="reviews" className="flex scroll-mt-28 flex-col gap-6">
            <h2 className="pf-h text-[clamp(28px,3vw,40px)]">
              What buyers say{reviewCount > 0 ? ` (${reviewCount})` : ''}
            </h2>
            <div className="flex flex-wrap items-start gap-x-12 gap-y-8">
              <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
                {reviews.length === 0 ? (
                  <p className="m-0 text-[19px] font-semibold leading-7">
                    No reviews yet. Be the first to tell others how it was.
                  </p>
                ) : (
                  reviews.map((review) => (
                    <article key={review.id} className="pf-card flex flex-col gap-2 p-5 !shadow-[5px_5px_0_#052624]">
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Stars value={review.rating} size={20} />
                          <span className="sr-only">{review.rating} out of 5</span>
                          {review.verifiedPurchase && <PfChip bg="#E0F0EC">Bought this</PfChip>}
                        </div>
                        <span className="text-[16px] font-semibold text-[#4F6865]">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.title && <h3 className="m-0 text-[20px] font-bold">{review.title}</h3>}
                      {review.comment && (
                        <p className="m-0 break-words text-[18px] font-semibold leading-[27px]">{review.comment}</p>
                      )}
                      <p className="m-0 text-[17px] font-bold">{review.userName}</p>
                    </article>
                  ))
                )}
              </div>

              <div className="pf-card flex min-w-0 flex-[1_1_380px] flex-col gap-4 p-5 md:p-7">
                <h3 className="pf-h text-[24px]">Write a review</h3>
                {!isSignedIn ? (
                  <>
                    <p className="m-0 text-[18px] font-semibold">Sign in to write a review.</p>
                    <PfLinkButton href="/sign-in" tone="white" size="sm" className="self-start">
                      Sign in
                    </PfLinkButton>
                  </>
                ) : reviewSuccess ? (
                  <p role="status" className="m-0 text-[19px] font-bold text-[#0D5E5B]">
                    Thank you for your review!
                  </p>
                ) : (
                  <form onSubmit={handleSubmitReview} className="flex flex-col gap-4">
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="mb-1 p-0 text-[17px] font-bold">How many stars?</legend>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                            aria-pressed={reviewForm.rating === star}
                            onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 hover:bg-[#E0F0EC]"
                          >
                            <Star
                              width={30}
                              height={30}
                              strokeWidth={2.4}
                              aria-hidden="true"
                              className={star <= reviewForm.rating ? 'fill-[#FFC21A] text-[#052624]' : 'fill-white text-[#052624]'}
                            />
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <label className="pf-label">
                      Short title
                      <input
                        id="review-title"
                        className="pf-in"
                        placeholder="Say it in a few words"
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                      />
                    </label>
                    <label className="pf-label">
                      Your review
                      <textarea
                        id="review-comment"
                        className="pf-in"
                        placeholder="How was it?"
                        rows={4}
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      />
                    </label>
                    {reviewError && (
                      <p role="alert" className="pf-error m-0">
                        {reviewError}
                      </p>
                    )}
                    <PfButton type="submit" size="sm" disabled={submittingReview} className="self-start">
                      {submittingReview ? 'Sending...' : 'Send review'}
                    </PfButton>
                  </form>
                )}
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="flex flex-col gap-6">
              <h2 className="pf-h text-[clamp(28px,3vw,40px)]">More like this</h2>
              <div className="flex flex-wrap gap-6">
                {relatedProducts.map((p) => (
                  <ShopProductRow key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
