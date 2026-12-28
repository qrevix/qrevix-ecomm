'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bowlby_One, Grandstander } from 'next/font/google';

const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], display: 'swap' });
const grandstander = Grandstander({ weight: ['600', '700'], subsets: ['latin'], display: 'swap' });

export interface PickCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PickProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  unit: string;
  moq: number;
  image: string;
  categoryId: string;
}

const INK = '#052624';
/** Tab and dot colours, handed out to categories in order. */
const TAB_COLOURS = ['#FFC21A', '#B4D8D1', '#F5E6C4', '#E0F0EC'];
/** Most rows shown under one tab. The rest are behind "See all". */
const MAX_ROWS = 8;
const NUMBER_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function countWord(n: number) {
  return n >= 2 && n <= 10 ? NUMBER_WORDS[n] : String(n);
}

function plural(unit: string, n: number) {
  if (n === 1) return unit;
  if (/^(kg|g|ml|l|ltr|pcs)$/i.test(unit)) return unit;
  return /(x|s|ch|sh)$/i.test(unit) ? `${unit}es` : `${unit}s`;
}

function rupees(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

function Burst({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="72"
      height="96"
      viewBox="0 0 90 120"
      aria-hidden="true"
      className="hidden shrink-0 sm:block"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M84 30 L44 10 M78 60 L6 60 M84 90 L44 110"
        fill="none"
        stroke={INK}
        strokeWidth="11"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Arrow() {
  return (
    <svg
      width="40"
      height="20"
      viewBox="0 0 44 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 10h38M32 3l8 7-8 7" />
    </svg>
  );
}

export function PickYourBoxClient({
  categories,
  products,
  moreCategories = false,
}: {
  categories: PickCategory[];
  products: PickProduct[];
  /** True when the store has more categories than the tabs shown here. */
  moreCategories?: boolean;
}) {
  const [tab, setTab] = useState<string>('all');
  const [pickedId, setPickedId] = useState<string | null>(null);

  const colourOf = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c, i) => map.set(c.id, TAB_COLOURS[i % TAB_COLOURS.length]));
    return (categoryId: string) => map.get(categoryId) || '#E0F0EC';
  }, [categories]);

  const inTab = tab === 'all' ? products : products.filter((p) => p.categoryId === tab);
  const rows = inTab.slice(0, MAX_ROWS);
  const picked = rows.find((p) => p.id === pickedId) || rows[0];
  const activeCategory = categories.find((c) => c.id === tab);
  const seeAllHref = activeCategory ? `/products?category=${activeCategory.slug}` : '/products';

  const tabs =
    categories.length > 0
      ? [
          {
            id: 'all',
            label: 'All',
            bg: '#0D5E5B',
            fg: '#FFF6E2',
            round: true,
          },
          ...categories.map((c) => ({ id: c.id, label: c.name, bg: colourOf(c.id), fg: INK, round: false })),
        ]
      : [];

  if (!picked) return null;

  return (
    <section
      aria-labelledby="pick-your-box-title"
      className={`${grandstander.className} bg-[#FFFCF4] px-5 py-14 text-[#052624] md:px-16 md:py-20`}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 md:gap-9">
        <div className="flex items-center justify-center gap-7">
          <Burst />
          <h2
            id="pick-your-box-title"
            className={`${bowlby.className} m-0 text-center text-[clamp(40px,6.4vw,92px)] uppercase leading-none`}
          >
            <span className="inline-block -rotate-[1.5deg]">Pick</span>{' '}
            <span className="inline-block rotate-1">your</span>{' '}
            <span className="inline-block -rotate-1">box.</span>
          </h2>
          <Burst flip />
        </div>

        <p className="-mt-3 text-center text-[20px] font-semibold leading-7 md:text-[28px] md:leading-9">
          {products.length === 1
            ? 'This is what we sell in bulk.'
            : `${countWord(products.length).replace(/^./, (c) => c.toUpperCase())} things we sell in bulk. Pick one.`}
        </p>

        {tabs.length > 0 && (
          <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-x-[18px] gap-y-3.5">
            {tabs.map((t) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setTab(t.id);
                    setPickedId(null);
                  }}
                  className="flex min-h-[56px] items-center justify-center border-[3px] border-[#052624] px-7 text-[18px] font-bold uppercase tracking-[0.04em] transition-[transform,box-shadow] duration-150 hover:brightness-105 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#052624] md:text-[20px]"
                  style={{
                    background: t.bg,
                    color: t.fg,
                    borderRadius: t.round ? 999 : 10,
                    boxShadow: on ? '0 0 0 #052624' : '4px 4px 0 #7E9A96',
                    transform: on ? 'translate(4px, 4px)' : 'none',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
            {moreCategories && (
              <Link
                href="/products"
                className="flex min-h-[56px] items-center justify-center rounded-full border-[3px] border-dashed border-[#052624] px-7 text-[18px] font-bold uppercase tracking-[0.04em] text-[#052624] no-underline hover:bg-[#E0F0EC] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#052624] md:text-[20px]"
              >
                See all types
              </Link>
            )}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-start gap-x-[72px] gap-y-14">
          <div className="mx-auto w-full max-w-[400px] flex-[0_1_400px]">
            <div
              className="relative -rotate-[1.5deg] border-[3px] border-[#052624] bg-white p-4"
              style={{ boxShadow: `12px 12px 0 ${INK}` }}
            >
              {picked.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={picked.id}
                  src={picked.image}
                  alt={picked.name}
                  className="block aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-[#FBF0D8] p-6 text-center text-[20px] font-bold">
                  {picked.name}
                </div>
              )}
              <div className="absolute -right-6 -top-8 flex h-[108px] w-[108px] rotate-[8deg] flex-col items-center justify-center rounded-full border-[3px] border-[#052624] bg-[#FFC21A] text-[#052624] md:-right-[34px]">
                <span className={`${bowlby.className} text-[42px] leading-10`}>{picked.moq}</span>
                <span className="text-[13px] font-bold uppercase tracking-[0.06em]">{picked.unit} min</span>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_520px] flex-col">
            <div className="flex flex-col border-t-[3px] border-[#052624]">
              {rows.map((p) => {
                const on = p.id === picked.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPickedId(p.id)}
                    onMouseEnter={() => setPickedId(p.id)}
                    onFocus={() => setPickedId(p.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-0 border-b-2 border-solid border-[#D3DDD5] bg-transparent pb-5 pt-[22px] text-left text-[#052624] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#052624]"
                  >
                    <span
                      className={`${bowlby.className} text-[clamp(22px,2.3vw,32px)] uppercase leading-[1.15] transition-[padding] duration-150`}
                      style={{
                        padding: on ? '0 14px' : '0',
                        boxShadow: on ? `inset 0 -8px 0 ${colourOf(p.categoryId)}` : 'none',
                      }}
                    >
                      {p.name}
                    </span>
                    <span className="flex items-center gap-2.5 whitespace-nowrap text-[18px] font-bold uppercase tracking-[0.04em]">
                      <span
                        aria-hidden="true"
                        className="box-border h-3.5 w-3.5 rounded-full border-[3px] border-[#052624]"
                        style={{ background: colourOf(p.categoryId) }}
                      />
                      {rupees(p.price)} a {p.unit}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href={`/products/${picked.slug}`}
                className="inline-flex h-16 -rotate-1 items-center gap-4 border-[3px] border-[#052624] bg-[#FFC21A] px-8 text-[20px] font-bold uppercase tracking-[0.03em] text-[#052624] no-underline transition-transform duration-150 hover:-translate-y-[3px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#052624] md:text-[22px]"
              >
                View this {picked.unit}
                <Arrow />
              </Link>
              <span className="text-[18px] font-semibold md:text-[20px]">
                Minimum order: {picked.moq} {plural(picked.unit, picked.moq)}.
              </span>
              {inTab.length > rows.length && (
                <Link
                  href={seeAllHref}
                  className="inline-flex min-h-[44px] items-center text-[18px] font-bold text-[#052624] underline underline-offset-[5px]"
                >
                  See all {inTab.length}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
