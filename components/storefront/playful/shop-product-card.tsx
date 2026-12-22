'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/lib/cart-context';
import { activeTier, type EcommProduct } from '@/lib/types';
import { PfButton, PfStepper, pluralUnit, rupees } from './ui';

const TILTS = ['-rotate-[0.7deg]', 'rotate-[0.6deg]', '-rotate-[0.5deg]', 'rotate-[0.7deg]'];

/** Product card of the playful shop grid: picture, name, price, stepper and Add. */
export function ShopProductCard({ product, index = 0 }: { product: EcommProduct; index?: number }) {
  const { addItem, items } = useCart();
  const moq = Math.max(1, product.moq || 1);
  const stepSize = Math.max(1, product.stepSize || 1);
  const unit = product.unit || 'piece';
  const soldOut = product.stock <= 0;

  const [qty, setQty] = useState(moq);
  const [justAdded, setJustAdded] = useState(false);

  const inBag = items.find((i) => i.productId === product.id)?.quantity ?? 0;
  const tier = activeTier(qty, product.priceTiers);
  const unitPrice = tier ? tier.price : product.price;
  const hasDiscount = !!product.compareAtPrice && product.compareAtPrice > unitPrice;
  const href = `/products/${product.slug}`;

  function add() {
    if (soldOut) return;
    addItem({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      price: unitPrice,
      originalPrice: product.price,
      priceTiers: product.priceTiers,
      image: product.images[0] || '',
      quantity: qty,
      stock: product.stock,
      unit: product.unit,
      moq,
      stepSize,
      packSize: product.packSize,
      hsnCode: product.hsnCode,
      categoryName: product.categoryName,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  }

  const meta = [
    moq > 1 ? `Minimum ${moq} ${pluralUnit(unit, moq)}` : `Sold by the ${unit}`,
    product.packSize?.label,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className={`pf-card flex min-w-0 flex-col gap-3.5 px-4 pb-[22px] pt-4 ${TILTS[index % TILTS.length]}`}>
      <Link href={href} prefetch tabIndex={-1} aria-hidden="true" className="relative block aspect-square overflow-hidden rounded-xl border-[3px] border-[#14110F] bg-[#FFF1CF]">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt=""
            fill
            loading="lazy"
            className="object-cover object-center"
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px"
          />
        ) : (
          <span className="flex h-full items-center justify-center p-4 text-center text-[18px] font-bold">{product.name}</span>
        )}
        {soldOut && (
          <span className="pf-chip absolute left-2 top-2" style={{ background: '#FFFFFF' }}>
            Sold out
          </span>
        )}
        {!soldOut && hasDiscount && (
          <span className="pf-chip absolute left-2 top-2">Save {rupees(product.compareAtPrice! - unitPrice)}</span>
        )}
      </Link>

      <h2 className="pf-h break-words text-[22px] leading-[1.1] md:text-[24px]">
        <Link href={href} prefetch className="text-[#14110F] no-underline hover:underline">
          {product.name}
        </Link>
      </h2>

      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="pf-h text-[32px] leading-none">{rupees(unitPrice)}</span>
        <span className="text-[18px] font-bold uppercase">a {unit}</span>
        {hasDiscount && (
          <span className="text-[16px] font-semibold text-[#6B6558] line-through">
            <span className="sr-only">Was </span>
            {rupees(product.compareAtPrice!)}
          </span>
        )}
      </div>

      <span className="text-[17px] font-semibold leading-snug">{meta}</span>

      <div className="mt-auto flex flex-wrap items-center gap-2.5">
        {!soldOut && (
          <PfStepper
            value={qty}
            unit={unit}
            onDecrease={() => setQty((q) => Math.max(moq, q - stepSize))}
            onIncrease={() => setQty((q) => Math.min(product.stock, q + stepSize))}
            canDecrease={qty > moq}
            canIncrease={qty + stepSize <= product.stock}
          />
        )}
        <PfButton
          size="sm"
          onClick={add}
          disabled={soldOut}
          aria-label={soldOut ? `${product.name} is sold out` : `Add ${qty} ${pluralUnit(unit, qty)} of ${product.name} to bag`}
          className="flex-[1_1_90px] !px-[18px]"
        >
          {soldOut ? 'Sold out' : justAdded ? 'Added' : 'Add'}
        </PfButton>
      </div>

      <span role="status" className="text-[17px] font-bold text-[#1F6B0A]" hidden={inBag === 0}>
        {inBag > 0 ? `In your bag: ${inBag} ${pluralUnit(unit, inBag)}` : ''}
      </span>
    </article>
  );
}

/** Small sideways card: picture, name and price. Used for "more like this" rows. */
export function ShopProductRow({ product }: { product: EcommProduct }) {
  const unit = product.unit || 'piece';
  return (
    <Link
      href={`/products/${product.slug}`}
      prefetch
      className="pf-card flex min-w-0 max-w-[420px] flex-[1_1_280px] items-center gap-4 p-3.5 text-[#14110F] no-underline"
    >
      <span className="pf-thumb relative block h-24 w-24 overflow-hidden">
        {product.images[0] && (
          <Image src={product.images[0]} alt="" fill loading="lazy" className="object-cover" sizes="96px" />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="pf-h break-words text-[20px] leading-[1.1]">{product.name}</span>
        <span className="text-[18px] font-bold">
          {rupees(product.price)} a {unit}
        </span>
        {product.stock <= 0 && <span className="text-[16px] font-bold text-[#B3261E]">Sold out</span>}
      </span>
    </Link>
  );
}
