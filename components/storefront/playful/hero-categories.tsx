import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { fetchShopCategories, type ShopCategory } from '@/lib/shop-categories';
import { PfArrow } from './ui';

const SHOWN = 3;
const COLOURS = ['#FFD25E', '#8FCBEF', '#F58C7C'];

/** Most products in stock first, then most products listed, then by name. */
function topCategories(categories: ShopCategory[]) {
  return [...categories]
    .sort((a, b) => b.inStock - a.inStock || b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, SHOWN);
}

function availability(c: ShopCategory) {
  if (c.inStock > 0) return `${c.inStock} in stock`;
  return `${c.count} ${c.count === 1 ? 'item' : 'items'}`;
}

/**
 * The lower part of the home page hero: the top three categories with their
 * uploaded pictures and a "Show more" button, with one drawing on each side.
 * On a phone the drawings stand on both sides of the button, as three cards
 * need the full width.
 */
export function HeroCategoryRow({ categories, left, right }: { categories: ShopCategory[]; left: ReactNode; right: ReactNode }) {
  const top = topCategories(categories);
  return (
    <div
      className={`grid w-full grid-cols-[1fr_auto_1fr] items-end gap-x-3 gap-y-5 max-md:-mx-7 max-md:w-[calc(100%+56px)] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-x-8 ${
        top.length > 0 ? '[grid-template-areas:"cats_cats_cats"_"left_more_right"] md:[grid-template-areas:"left_cats_right"_"left_more_right"]' : '[grid-template-areas:"left_more_right"]'
      }`}
    >
      <div className="w-full max-w-[84px] justify-self-end [grid-area:left] md:max-w-[clamp(96px,16vw,226px)] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">{left}</div>
      {top.length > 0 && (
        <nav aria-label="Shop by category" className="min-w-0 [grid-area:cats]">
          <ul className="m-0 flex list-none justify-center gap-2 p-0 min-[380px]:gap-3 lg:gap-5">
            {top.map((c, i) => (
              <li key={c.id} className="min-w-0 max-w-[210px] flex-[1_1_0] md:w-[clamp(132px,16vw,230px)] md:max-w-none md:flex-none" data-fx="up" data-i={i + 5}>
                <Link
                  href={`/products?category=${encodeURIComponent(c.slug)}`}
                  className="flex h-full flex-col items-center gap-2 rounded-[18px] border-[3px] border-[#14110F] bg-white p-1.5 pb-3 text-center text-[#14110F] no-underline shadow-[5px_5px_0_#14110F] transition-transform duration-150 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:gap-2.5 lg:p-2.5 lg:pb-3.5"
                >
                  <span
                    className="relative block h-[96px] w-full flex-none overflow-hidden rounded-xl border-[3px] border-[#14110F] lg:h-[136px]"
                    style={{ background: COLOURS[i % COLOURS.length] }}
                  >
                    {c.imageUrl && <Image src={c.imageUrl} alt="" fill priority sizes="230px" className="object-cover object-center" />}
                  </span>
                  <span className="flex min-w-0 max-w-full flex-col gap-0.5">
                    <span className="break-words text-[15px] font-bold leading-5 min-[430px]:text-[18px] lg:text-[24px] lg:leading-7">{c.name}</span>
                    <span className="text-[14px] font-semibold leading-5 min-[430px]:text-[16px] lg:text-[18px]">{availability(c)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <span data-fx="up" data-i="8" className="justify-self-center self-center [grid-area:more]">
        <Link href="/products" className="pf-button max-md:!gap-2.5 max-md:!px-4 max-md:!text-[17px]">
          {top.length > 0 ? 'Show more' : 'Shop now'}
          <PfArrow />
        </Link>
      </span>
      <div className="w-full max-w-[84px] justify-self-start [grid-area:right] md:max-w-[clamp(90px,14vw,200px)] [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">{right}</div>
    </div>
  );
}

export async function HeroCategories(sides: { left: ReactNode; right: ReactNode }) {
  return <HeroCategoryRow categories={await fetchShopCategories()} {...sides} />;
}
