import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HomeHeroNav } from './home-hero-nav';

/* Background: a fine dot grid on ink, brightest on the right and fading left. */
function HeroPattern() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMaxYMid slice"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    >
      <defs>
        <pattern id="qx-hero-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.4" fill="#F5F3EE" />
        </pattern>
        <radialGradient id="qx-hero-fade" cx="1090" cy="400" r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
        </radialGradient>
        <mask id="qx-hero-mask">
          <rect width="1440" height="800" fill="url(#qx-hero-fade)" />
        </mask>
      </defs>
      <rect width="1440" height="800" fill="url(#qx-hero-grid)" mask="url(#qx-hero-mask)" />
    </svg>
  );
}

/**
 * Home hero ("Hero B" in the redesign): a full-width ink stage with a
 * dotted background, an oversized two-tone headline and the single
 * turmeric action. A bone delivery band and two promo cards sit underneath.
 */
export function HomeHero({ pincode }: { pincode?: string }) {
  return (
    <div className="flex flex-col">
      {/* Hero plus delivery band fill the first screen (minus the phone tab bar). */}
      <div className="flex min-h-[calc(100svh-72px)] flex-col md:min-h-[100svh]">
      <section className="relative isolate flex flex-1 flex-col overflow-hidden bg-ink-900 text-bone">
        <HeroPattern />
        <HomeHeroNav />
        <div className="mx-auto mt-auto flex w-full max-w-[1440px] flex-col items-start gap-6 px-5 pb-10 pt-10 md:gap-7 md:px-16 md:pb-[72px] md:pt-16">
          <span className="qx-rise inline-flex h-9 items-center gap-2.5 rounded-lg bg-bone px-4 text-[12px] font-bold tracking-[0.12em] text-ink-900 md:text-[13px]">
            <span className="h-2 w-2 rounded-full bg-turmeric-500" />
            SAME-DAY DELIVERY · HYDERABAD
          </span>

          <h1 className="qx-rise font-display text-[clamp(34px,7vw,96px)] font-semibold leading-[1] tracking-[-0.05em] [animation-delay:80ms]">
            Buy in bulk.
            <span className="block text-turmeric-400">Get it today.</span>
          </h1>

          <p className="qx-rise max-w-[540px] text-[17px] leading-[26px] text-[#E4E1DA] [animation-delay:160ms] md:text-[24px] md:leading-[34px]">
            Buy by the box at low prices. We deliver to your shop or home
            in Hyderabad the same day.
          </p>

          <div className="qx-rise flex flex-wrap gap-3 [animation-delay:240ms] md:gap-3.5">
            <Link
              href="/products"
              className="qx-cta h-14 gap-3.5 pl-7 pr-2 text-[17px] focus-visible:outline-none focus-visible:shadow-q-focus md:h-16 md:pl-8 md:text-lg"
            >
              Shop now
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-900 text-bone md:h-12 md:w-12">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
            <Link
              href="/quotes/new"
              className="inline-flex h-14 items-center rounded-full border-[1.5px] border-bone/50 px-7 text-[17px] font-semibold text-bone transition-colors hover:border-bone hover:bg-bone/10 focus-visible:outline-none focus-visible:shadow-q-focus md:h-16 md:px-8 md:text-lg"
            >
              Ask for a bulk price
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-bone text-ink-900">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5 md:px-16 md:py-[26px]">
          <p className="font-display text-[22px] font-semibold leading-7 tracking-[-0.03em] md:text-[32px] md:leading-[38px]">
            {pincode ? `Delivering to ${pincode} today.` : 'Delivering across Hyderabad today.'}
          </p>
          <Link
            href="/products"
            className="inline-flex h-11 items-center gap-2 text-[14px] font-bold tracking-[0.06em] underline underline-offset-[6px] hover:text-ink-600 md:text-[15px]"
          >
            SEE ALL PRODUCTS <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
      </div>

      <div className="mx-auto w-full max-w-[1280px] px-4 pt-5 md:px-6 md:pt-8">
        <div className="-mx-4 flex min-w-0 gap-3 overflow-x-auto px-4 scrollbar-none md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0">
          <div className="flex w-[280px] shrink-0 flex-col justify-between gap-4 rounded-q-lg bg-white p-[18px] shadow-q-sm md:w-auto md:flex-row md:items-center md:gap-6 md:rounded-q-xl md:p-8">
            <div className="flex flex-col gap-1.5 md:gap-2">
              <span className="hidden text-[11px] font-semibold uppercase leading-[14px] tracking-[0.08em] text-muted-foreground md:block">
                GST invoice
              </span>
              <h2 className="font-display text-[19px] font-bold leading-6 tracking-[-0.02em] text-foreground md:text-[24px] md:leading-[30px]">
                Add your GST number once. It prints on every bill.
              </h2>
            </div>
            <Link
              href="/account/business-details"
              className="inline-flex h-11 shrink-0 items-center self-start rounded-full bg-ink-900 px-5 text-[14px] font-semibold text-bone transition-colors hover:bg-ink-800 focus-visible:outline-none focus-visible:shadow-q-focus md:self-center md:text-[15px]"
            >
              Add business details
            </Link>
          </div>
          <div className="flex w-[280px] shrink-0 flex-col justify-center gap-1.5 rounded-q-lg bg-tint-peach p-[18px] md:w-auto md:gap-2 md:rounded-q-xl md:p-8">
            <span className="hidden text-[11px] font-semibold uppercase leading-[14px] tracking-[0.08em] text-ink-600 md:block">
              Bulk pricing
            </span>
            <h2 className="font-display text-[19px] font-bold leading-6 tracking-[-0.02em] text-foreground md:text-[24px] md:leading-[30px]">
              Buy more, pay less per box.
            </h2>
            <p className="text-[13px] leading-[18px] text-ink-600 md:text-[15px] md:leading-[22px]">
              No coupon needed. You see the lower price in your cart.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
