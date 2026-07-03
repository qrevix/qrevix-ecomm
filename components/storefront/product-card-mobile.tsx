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

function CartControl({
  qty,
  moq,
  stepSize,
  stock,
  onAdd,
  onChange,
  compact = false,
}: {
  qty: number;
  moq: number;
  stepSize: number;
  stock: number;
  onAdd: (e: React.MouseEvent) => void;
  onChange: (delta: number, e: React.MouseEvent) => void;
  compact?: boolean;
}) {
  const btn = compact ? 'h-6 w-6' : 'h-7 w-7';
  const icon = compact ? 'h-2.5 w-2.5' : 'h-3 w-3';

  if (qty > 0) {
    return (
      <div
        className={cn(
          'inline-flex items-center overflow-hidden rounded-full border border-primary bg-white shadow-sm',
          compact ? 'h-6' : 'h-7'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Decrease quantity"
          className={cn(btn, 'flex items-center justify-center text-primary')}
          onClick={(e) => onChange(-stepSize, e)}
        >
          <Minus className={icon} />
        </button>
        <span
          className={cn(
            'min-w-[1.1rem] text-center font-bold tabular-nums text-foreground',
            compact ? 'text-[10px]' : 'text-[11px]'
          )}
        >
          {qty}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          className={cn(btn, 'flex items-center justify-center text-primary disabled:opacity-40')}
          disabled={stock > 0 && qty >= stock}
          onClick={(e) => onChange(stepSize, e)}
        >
          <Plus className={icon} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={stock <= 0}
      onClick={onAdd}
      className={cn(
        'flex items-center justify-center rounded-full border border-primary bg-white text-primary shadow-sm transition-transform active:scale-95 disabled:border-muted-foreground disabled:text-muted-foreground',
        btn
      )}
      aria-label="Add to cart"
    >
      {stock <= 0 ? (
        <span className="text-xs font-bold leading-none">×</span>
      ) : (
        <Plus className={cn(icon, 'stroke-[2.5]')} />
      )}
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

  const packLabel =
    product.packSize?.label ||
    `${product.unit}${moq > 1 ? ` · min ${moq}` : ''}`;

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

  if (isRail) {
    return (
      <article className="flex w-full flex-col">
        <div className="relative overflow-hidden rounded-2xl">
          <Link
            href={`/products/${product.slug}`}
            prefetch
            className="relative block aspect-square overflow-hidden bg-muted/15"
            aria-label={product.name}
          >
            {product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                loading="lazy"
                className="object-cover object-center"
                sizes={MOBILE_CARD_SIZES}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Leaf className="h-7 w-7 text-muted-foreground/30" />
              </div>
            )}
          </Link>

          <div className="absolute bottom-1.5 right-1.5 z-10">
            <CartControl
              qty={qty}
              moq={moq}
              stepSize={stepSize}
              stock={product.stock}
              onAdd={addToCart}
              onChange={changeQty}
              compact
            />
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-0.5 px-0.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 tabular-nums">
            <span className="text-[13px] font-bold text-foreground">
              {formatPrice(unitPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
          </div>
          {hasDiscount && discountAmt > 0 && (
            <p className="text-[10px] font-semibold text-primary">
              {formatPrice(discountAmt)} OFF
            </p>
          )}
          <Link
            href={`/products/${product.slug}`}
            prefetch
            className="line-clamp-2 text-[11px] font-medium leading-snug text-foreground"
            title={product.name}
          >
            {product.name}
          </Link>
          <p className="line-clamp-1 text-[10px] text-muted-foreground">
            {packLabel}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/30 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          prefetch
          className="relative block aspect-square overflow-hidden bg-muted/15"
          aria-label={product.name}
        >
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              loading="lazy"
              className="object-cover object-center"
              sizes={MOBILE_CARD_SIZES}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Leaf className="h-8 w-8 text-muted-foreground/30" />
            </div>
          )}
        </Link>

        <div className="absolute bottom-2 right-2 z-10">
          <CartControl
            qty={qty}
            moq={moq}
            stepSize={stepSize}
            stock={product.stock}
            onAdd={addToCart}
            onChange={changeQty}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 px-2.5 pb-2.5 pt-2">
        <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
          <span className="text-[12px] font-bold text-foreground">
            {formatPrice(unitPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[10px] text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice!)}
            </span>
          )}
        </div>
        {hasDiscount && discountAmt > 0 && (
          <p className="text-[9px] font-semibold text-primary">
            {formatPrice(discountAmt)} OFF
          </p>
        )}
        <Link
          href={`/products/${product.slug}`}
          prefetch
          className="line-clamp-2 min-h-[2rem] text-[11px] font-medium leading-snug text-foreground"
          title={product.name}
        >
          {product.name}
        </Link>
        <p className="line-clamp-1 text-[10px] text-muted-foreground">
          {packLabel}
        </p>
      </div>
    </article>
  );
}
