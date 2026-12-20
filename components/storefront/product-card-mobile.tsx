'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Leaf, Minus, Plus } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { type EcommProduct, activeTier } from '@/lib/types';
import { cn } from '@/lib/utils';

const MOBILE_CARD_SIZES =
  '(max-width: 640px) 40vw, (max-width: 1024px) 28vw, (max-width: 1280px) 16vw, 14vw';

function formatPrice(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

interface ProductCardMobileProps {
  product: EcommProduct;
  variant?: 'grid' | 'rail';
}

/** Qrevix ADD pill (outlined ink) that becomes an ink stepper once in the cart. */
function CartControl({
  qty,
  stepSize,
  stock,
  name,
  onAdd,
  onChange,
  compact = false,
}: {
  qty: number;
  moq: number;
  stepSize: number;
  stock: number;
  name: string;
  onAdd: (e: React.MouseEvent) => void;
  onChange: (delta: number, e: React.MouseEvent) => void;
  compact?: boolean;
}) {
  const h = compact ? 'h-[34px]' : 'h-9';
  const btn = compact ? 'h-[30px] w-[30px]' : 'h-8 w-8';

  if (qty > 0) {
    return (
      <div
        className={cn(
          'inline-flex items-center rounded-full bg-ink-900 p-0.5 text-bone shadow-q-sm',
          h
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label={`Remove ${stepSize} of ${name}`}
          className={cn(btn, 'flex items-center justify-center rounded-full hover:bg-ink-600 focus-visible:outline-none focus-visible:shadow-q-focus')}
          onClick={(e) => onChange(-stepSize, e)}
        >
          <Minus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <span className="min-w-[24px] text-center text-sm font-bold tabular-nums" aria-live="polite">
          {qty}
        </span>
        <button
          type="button"
          aria-label={`Add ${stepSize} more of ${name}`}
          className={cn(btn, 'flex items-center justify-center rounded-full hover:bg-ink-600 disabled:opacity-40 focus-visible:outline-none focus-visible:shadow-q-focus')}
          disabled={stock > 0 && qty >= stock}
          onClick={(e) => onChange(stepSize, e)}
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={stock <= 0}
      onClick={onAdd}
      aria-label={stock <= 0 ? `${name} is out of stock` : `Add ${name} to cart`}
      className={cn(
        'inline-flex items-center justify-center rounded-full border-[1.5px] border-ink-900 bg-white px-4 text-[13px] font-bold tracking-[0.02em] text-ink-900 shadow-q-sm transition-[background-color,transform] hover:bg-ink-50 active:scale-95 focus-visible:outline-none focus-visible:shadow-q-focus disabled:border-input disabled:bg-[#EFEBE3] disabled:text-[#8A8A95]',
        compact ? 'h-[34px] min-w-[72px]' : 'h-9 min-w-[80px]'
      )}
    >
      {stock <= 0 ? 'SOLD OUT' : 'ADD'}
    </button>
  );
}

export function ProductCardMobile({
  product,
  variant = 'grid',
}: ProductCardMobileProps) {
  const { addItem, items, updateQuantity, removeItem } = useCart();
  const moq = Math.max(1, product.moq || 1);
  const stepSize = Math.max(1, product.stepSize || 1);

  const cartLine = items.find((i) => i.productId === product.id);
  const qty = cartLine?.quantity ?? 0;

  const tier = activeTier(qty || moq, product.priceTiers);
  const unitPrice = tier ? tier.price : product.price;
  const hasDiscount =
    !!product.compareAtPrice && product.compareAtPrice > product.price;
  const discountAmt = hasDiscount ? product.compareAtPrice! - unitPrice : 0;

  const unitLabel = product.unit || 'unit';
  const plural = (n: number) => (n === 1 ? unitLabel : `${unitLabel}${/(s|x|ch|sh)$/i.test(unitLabel) ? 'es' : 's'}`);
  const metaLabel = [
    product.packSize?.label,
    moq > 1 ? `Min. order ${moq} ${plural(moq)}` : null,
  ]
    .filter(Boolean)
    .join(' · ') || `Sold per ${unitLabel}`;

  function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: unitPrice,
      originalPrice: product.price,
      priceTiers: product.priceTiers,
      image: product.images[0] || '',
      quantity: moq,
      stock: product.stock,
      unit: product.unit,
      moq,
      stepSize,
      packSize: product.packSize,
      hsnCode: product.hsnCode,
      categoryName: product.categoryName,
    });
  }

  function changeQty(delta: number, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!cartLine) return;
    const next = qty + delta;
    if (next < moq) {
      removeItem(product.id);
      return;
    }
    if (product.stock > 0 && next > product.stock) return;
    updateQuantity(product.id, next);
  }

  const isRail = variant === 'rail';
  const tint = tintFor(product.categoryName || '');

  return (
    <article className="qx-tile">
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          prefetch
          className={cn('relative block aspect-square overflow-hidden focus-visible:outline-none', tint)}
          aria-label={product.name}
          tabIndex={-1}
        >
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt=""
              fill
              loading="lazy"
              className="object-cover object-center"
              sizes={MOBILE_CARD_SIZES}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Leaf className="h-8 w-8 text-ink-400/50" aria-hidden="true" />
            </div>
          )}
        </Link>

        {hasDiscount && discountAmt > 0 && (
          <span className="absolute left-2 top-2 inline-flex h-5 items-center rounded-[6px] bg-turmeric-100 px-2 text-[10px] font-bold uppercase tracking-[0.06em] text-turmeric-800">
            {formatPrice(discountAmt)} off
          </span>
        )}

        <div className={cn('absolute z-10', isRail ? 'bottom-[-17px] right-2' : 'bottom-[-18px] right-3')}>
          <CartControl
            qty={qty}
            moq={moq}
            stepSize={stepSize}
            stock={product.stock}
            name={product.name}
            onAdd={addToCart}
            onChange={changeQty}
            compact={isRail}
          />
        </div>
      </div>

      <div className={cn('flex flex-1 flex-col gap-1.5', isRail ? 'px-3 pb-3 pt-[22px]' : 'px-4 pb-4 pt-6')}>
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className={cn('qx-price text-foreground', isRail ? 'text-[17px] leading-[22px]' : 'text-xl leading-6')}>
            {formatPrice(unitPrice)}
          </span>
          <span className="text-xs text-muted-foreground">/ {unitLabel}</span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through tabular-nums">
              {formatPrice(product.compareAtPrice!)}
            </span>
          )}
        </div>
        <Link
          href={`/products/${product.slug}`}
          prefetch
          className={cn(
            'line-clamp-2 font-semibold text-foreground hover:underline focus-visible:outline-none focus-visible:shadow-q-focus rounded-sm',
            isRail ? 'text-sm leading-[18px]' : 'text-[15px] leading-5'
          )}
          title={product.name}
        >
          {product.name}
        </Link>
        <p className={cn('line-clamp-1 text-muted-foreground', isRail ? 'text-xs' : 'text-[13px] leading-[18px]')}>
          {metaLabel}
        </p>
      </div>
    </article>
  );
}

/**
 * Pastel tint behind the packshot, by category (Qrevix › Colour): sand for
 * grains, peach for oil and masala, butter for dairy and sweets, sky for
 * beverages and fresh produce, lilac for cleaning, rose for snacks.
 */
function tintFor(category: string): string {
  const c = category.toLowerCase();
  if (/rice|atta|grain|flour|dal|pulse/.test(c)) return 'bg-tint-sand';
  if (/oil|ghee|masala|spice/.test(c)) return 'bg-tint-peach';
  if (/dairy|milk|sweet|cake|bakery/.test(c)) return 'bg-tint-butter';
  if (/clean|pack|hotel|electronic/.test(c)) return 'bg-tint-lilac';
  if (/snack/.test(c)) return 'bg-tint-rose';
  return 'bg-tint-sky';
}
