import { CratesLogo } from './crates-logo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PlayfulHeader } from './playful-header';
import { Zoom } from './mascots';
import { MascotRest } from './mascot-rest';
import { PfLinkButton } from './ui';

const FOOTER_LINKS = [
  { href: '/products', label: 'Shop' },
  { href: '/quotes/new', label: 'Bulk price' },
  { href: '/orders', label: 'My orders' },
  { href: '/profile', label: 'Account' },
  { href: '/cart', label: 'Bag' },
];

/**
 * The big site footer: a last call to ask for a bulk price, the links, the
 * van driving along the edge, and the name set as large as the screen.
 * `extra` goes directly below the "Stock up" call.
 */
export function PlayfulSiteFooter({ extra }: { extra?: ReactNode }) {
  return (
    <footer data-fx-section="" data-header="hide" className="relative overflow-hidden bg-[#FFF8EA] text-[#14110F]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-start gap-x-16 gap-y-10 px-5 pt-16 md:px-16 md:pt-24">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col items-start gap-5">
          <span className="text-[22px] font-bold uppercase tracking-[0.04em]" data-fx="up" data-i="1">
            Need a lot?
          </span>
          <h2 className="pf-h m-0 text-[clamp(64px,12vw,176px)] leading-[0.86]">
            <span className="inline-block -rotate-2" data-fx="word" data-i="2">
              Stock
            </span>
            <br />
            <span className="inline-block rotate-1" data-fx="word" data-i="3">
              up.
            </span>
          </h2>
          <p className="m-0 max-w-[440px] text-[20px] font-semibold leading-7" data-fx="up" data-i="4">
            For your shop, your event or your whole community. Tell us what you need and we come back with a lower price within one working day.
          </p>
          <span data-fx="up" data-i="5">
            <PfLinkButton href="/quotes/new" arrow size="lg">
              Ask for a bulk price
            </PfLinkButton>
          </span>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-[0_1_260px] flex-col border-[#14110F] md:border-l-[3px] md:border-dashed md:pl-10"
          data-fx="up"
          data-i="6"
        >
          {FOOTER_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="pf-foot-link">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {extra && <div className="mx-auto max-w-[1280px] px-5 pt-14 md:px-16 md:pt-20">{extra}</div>}
      {/* Room for the van. */}
      <div className="h-36 md:h-44" aria-hidden="true" />
      <div className="relative">
        <div className="pf-foot-van" aria-hidden="true">
          <Zoom width={210} />
        </div>
        <svg viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" className="relative block h-11 w-full">
          <path d="M0 24 C80 8 160 36 260 22 S420 6 520 24 S700 38 820 20 S1000 8 1120 26 S1320 36 1440 14 V44 H0 Z" fill="#F7A873" />
        </svg>
      </div>
      <div className="bg-[#F7A873] pt-6 max-md:pb-28">
        <div className="pf-foot-crates" aria-hidden="true">
          <CratesLogo />
        </div>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 pb-6 pt-8 text-[15px] font-bold uppercase tracking-[0.06em] md:px-16">
          <span>© {new Date().getFullYear()} Qrevix</span>
          <span>Hyderabad</span>
          <span>Need it? Get it today.</span>
        </div>
      </div>
    </footer>
  );
}

/** Page frame of the playful design: floating header, content, dark footer. */
export function PlayfulShell({ children, footerExtra }: { children: ReactNode; footerExtra?: ReactNode }) {
  return (
    <div className="pf-root flex flex-col">
      <MascotRest />
      <PlayfulHeader />
      <div className="flex-1">{children}</div>
      <PlayfulSiteFooter extra={footerExtra} />
    </div>
  );
}

const TILTS = ['-rotate-[1.5deg]', 'rotate-1', '-rotate-1', 'rotate-[1.5deg]'];

/** Headline with each word tilted a little, as in the design. */
export function TiltedWords({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className={`inline-block ${TILTS[i % TILTS.length]}`}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

/**
 * Coloured band at the top of an inner page: small label, big headline,
 * one line of text and a character on the right, ending in a wavy edge.
 */
export function PageBand({
  bg,
  kicker,
  title,
  sub,
  art,
  crumb,
}: {
  bg: string;
  kicker: string;
  title: string;
  sub?: ReactNode;
  art?: ReactNode;
  crumb?: ReactNode;
}) {
  return (
    <section className="box-border px-5 pt-[116px] md:px-16 md:pt-[132px]" style={{ background: bg }}>
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-x-14 gap-y-6 pb-7">
        <div className="pf-band-copy flex min-w-0 flex-[1_1_520px] flex-col items-start gap-4 pb-5">
          {crumb}
          <span className="inline-block -rotate-[1.5deg] bg-[#14110F] px-3.5 py-1.5 text-[16px] font-bold uppercase tracking-[0.08em] text-[#FFF8EA]">
            {kicker}
          </span>
          <h1 className="pf-h text-[clamp(40px,6vw,88px)] leading-none">
            <TiltedWords text={title} />
          </h1>
          {sub && <p className="m-0 max-w-[560px] text-[20px] font-semibold leading-7 md:text-[24px] md:leading-8">{sub}</p>}
        </div>
        {art && <div className="pf-band-art -mb-2 hidden flex-[0_1_auto] items-end justify-center sm:flex">{art}</div>}
      </div>
      <svg viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" className="-mx-5 block h-11 w-[calc(100%+40px)] md:-mx-16 md:w-[calc(100%+128px)]">
        <path d="M0 24 C80 8 160 36 260 22 S420 6 520 24 S700 38 820 20 S1000 8 1120 26 S1320 36 1440 14 V44 H0 Z" fill="#FFFDF7" />
      </svg>
    </section>
  );
}

/** Cream content area under a PageBand. */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <section className="box-border bg-[#FFFDF7] px-5 pb-20 pt-10 md:px-16 md:pb-[104px] md:pt-14">
      <div className="mx-auto max-w-[1280px]">{children}</div>
    </section>
  );
}
