'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Bachat, BoxMascot, Jhola } from './mascots';
import { PfLinkButton } from './ui';

const ICONS = {
  box: 'M3 8l9-5 9 5v8l-9 5-9-5z M3 8l9 5 9-5 M12 13v8',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  people:
    'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M16.5 11a2.5 2.5 0 1 0 0-5 M2.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5 M16.5 14.5c2.8 0 5 2 5 5',
};

interface Audience {
  id: string;
  tab: string;
  bg: string;
  title: string;
  tagline: string;
  goodFor: { icon: keyof typeof ICONS; label: string }[];
  text: string;
  cta: string;
  href: string;
  mascot: (width: number) => ReactNode;
}

const TEAL = '#0D5E5B';
const YELLOW = '#FFC21A';

const AUDIENCES: Audience[] = [
  {
    id: 'for-business',
    tab: 'Business',
    bg: TEAL,
    title: 'For your business',
    tagline: 'Low prices · By the box · GST bill',
    goodFor: [
      { icon: 'box', label: 'Daily stock' },
      { icon: 'calendar', label: 'Festival rush' },
      { icon: 'people', label: 'More customers' },
    ],
    text: 'Stock up without going to the market. Order what you need and we bring it to your door.',
    cta: 'Shop for your business',
    href: '/products',
    mascot: (w) => <BoxMascot width={w} move="cheer" />,
  },
  {
    id: 'for-homes',
    tab: 'Home',
    bg: YELLOW,
    title: 'For your home',
    tagline: 'Monthly stock · Big packs · Pay less',
    goodFor: [
      { icon: 'calendar', label: 'Monthly shopping' },
      { icon: 'people', label: 'Big families' },
      { icon: 'box', label: 'Guests at home' },
    ],
    text: "Buy the month's needs in one go and pay less than buying a little at a time.",
    cta: 'Shop for your home',
    href: '/products',
    mascot: (w) => <Jhola width={w} move="dance" />,
  },
  {
    id: 'for-events',
    tab: 'Events',
    bg: '#B4D8D1',
    title: 'For your event',
    tagline: 'Large orders · One delivery · One bill',
    goodFor: [
      { icon: 'people', label: 'Weddings' },
      { icon: 'calendar', label: 'Festivals' },
      { icon: 'box', label: 'Community meals' },
    ],
    text: 'Planning something big? Tell us what you need and ask for a bulk price.',
    cta: 'Ask for a bulk price',
    href: '/quotes/new',
    mascot: (w) => <Bachat width={w} move="bounce" />,
  },
];

const WAVE_DOWN = 'M0 0 H1440 V20 C1340 36 1240 8 1120 22 S960 38 840 20 S640 6 520 24 S300 36 180 18 S60 10 0 26 Z';
const WAVE_UP = 'M0 24 C80 8 160 36 260 22 S420 6 520 24 S700 38 820 20 S1000 8 1120 26 S1320 36 1440 14 V44 H0 Z';

function Wave({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" className={`block h-11 w-full ${className || ''}`}>
      <path d={d} fill="#FFFCF4" />
    </svg>
  );
}

function Panel({ a, mascotWidth }: { a: Audience; mascotWidth: number }) {
  return (
    <div className={`mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-center gap-x-16 gap-y-8 ${a.bg === TEAL ? 'pf-on-teal' : a.bg === YELLOW ? 'pf-on-yellow' : ''}`}>
      <div className="pf-stage-art pf-disc relative h-[240px] w-[240px] md:h-[310px] md:w-[310px]">
        {a.mascot(mascotWidth)}
      </div>
      <div className="pf-stage-copy flex min-w-0 flex-[1_1_440px] flex-col">
        <h2 className="pf-h mb-5 origin-left -rotate-[1.5deg] text-[clamp(38px,5vw,72px)] leading-none">{a.title}</h2>
        <div className="border-t-[3px] border-current py-3.5 text-[20px] font-bold leading-7 md:text-[24px] md:leading-8">{a.tagline}</div>
        <div className="flex flex-col gap-2.5 border-t-[3px] border-current pb-4 pt-3.5">
          <span className="text-[17px] font-bold tracking-[0.06em]">GOOD FOR</span>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {a.goodFor.map((g) => (
              <div key={g.label} className="flex flex-col items-start gap-1.5">
                <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={ICONS[g.icon]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <span className="text-[16px] font-bold uppercase tracking-[0.04em]">{g.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3.5 border-t-[3px] border-current pt-4">
          <p className="m-0 max-w-[480px] text-[18px] font-semibold leading-[26px] md:text-[20px] md:leading-7">{a.text}</p>
          <PfLinkButton href={a.href} arrow className="self-start">
            {a.cta}
          </PfLinkButton>
        </div>
      </div>
    </div>
  );
}

/** How far you scroll between one audience and the next, in screen heights. */
const ZONE = 1.75;
/** Past this share of a zone the stage moves on; before it, it settles back. */
const ADVANCE_AT = 0.5;
const SETTLE_FROM = 0.3;
const FLOOD_MS = 560;

const FLOOD_WAVE = 'M0 0 H1440 V70 C1200 122 1000 38 760 80 S300 132 0 58 Z';

type LenisLike = { scrollTo: (y: number, o?: { duration?: number; lock?: boolean; force?: boolean }) => void };
const getLenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;

/**
 * "For your business / home / event".
 *
 * On a wide screen it is one pinned stage with a stop for each audience.
 * A small scroll settles back to the current stop. A bigger one floods the
 * screen with the next colour, wave first, and carries you to the next stop,
 * where the new words and character arrive. The three tabs do the same.
 * On phones, and for people who turn motion off, it is three ordinary
 * sections one after another.
 */
export function AudienceStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const [flood, setFlood] = useState<{ to: number; dir: 'down' | 'up' } | null>(null);
  const activeRef = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const measure = () => {
    const el = wrap.current;
    if (!el) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const zone = window.innerHeight * ZONE;
    return { top, zone, travel: zone * (AUDIENCES.length - 1) };
  };

  const scrollToY = (y: number, lock: boolean) => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 0.65, lock, force: true });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const goTo = (i: number) => {
    const m = measure();
    if (!m || busy.current || i === activeRef.current) return;
    busy.current = true;
    setFlood({ to: i, dir: i > activeRef.current ? 'down' : 'up' });
    scrollToY(m.top + i * m.zone, true);
    window.setTimeout(() => {
      activeRef.current = i;
      setActive(i);
      setFlood(null);
    }, FLOOD_MS);
    window.setTimeout(() => {
      busy.current = false;
    }, FLOOD_MS + 220);
  };

  useEffect(() => {
    if (!pinned) return;
    let idle = 0;

    const onScroll = () => {
      const m = measure();
      if (!m) return;
      const offset = window.scrollY - m.top;
      window.clearTimeout(idle);

      // Outside the stage: quietly line up with the nearer end, no flood.
      if (offset < 0 || offset > m.travel) {
        if (busy.current) return;
        const end = offset < 0 ? 0 : AUDIENCES.length - 1;
        if (activeRef.current !== end) {
          activeRef.current = end;
          setActive(end);
        }
        return;
      }
      if (busy.current) return;

      const rel = offset / m.zone - activeRef.current;
      if (rel >= ADVANCE_AT && activeRef.current < AUDIENCES.length - 1) return goTo(activeRef.current + 1);
      if (rel <= -ADVANCE_AT && activeRef.current > 0) return goTo(activeRef.current - 1);

      // Scrolling has stopped part-way: settle back to the current stop.
      idle = window.setTimeout(() => {
        const now = measure();
        if (!now || busy.current) return;
        const off = window.scrollY - now.top;
        if (off < 0 || off > now.travel) return;
        const r = off / now.zone - activeRef.current;
        if (Math.abs(r) > SETTLE_FROM) scrollToY(now.top + activeRef.current * now.zone, false);
      }, 180);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
    };
    // goTo and measure only read refs, so they are safe to leave out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned]);

  if (!pinned) {
    return (
      <>
        {AUDIENCES.map((a) => (
          <section key={a.id} id={a.id} className="relative box-border" style={{ background: a.bg }}>
            <Wave d={WAVE_DOWN} />
            <div className="px-5 py-12 md:px-16 md:py-16">
              <Panel a={a} mascotWidth={220} />
            </div>
            <Wave d={WAVE_UP} />
          </section>
        ))}
      </>
    );
  }

  const current = AUDIENCES[active];
  const next = flood ? AUDIENCES[flood.to] : null;
  return (
    <div
      ref={wrap}
      id="for-business"
      data-header="clear"
      data-tone={(next ?? current).bg === TEAL ? 'teal' : undefined}
      className="relative"
      style={{ height: `${(1 + ZONE * (AUDIENCES.length - 1)) * 100}vh` }}
    >
      {/* The colour fills the whole screen while pinned. The wavy edges sit
          just outside, over the sections above and below. */}
      <svg viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full z-[3] block h-11 w-full translate-y-px">
        <path d={WAVE_UP} fill={AUDIENCES[0].bg} />
      </svg>
      <svg viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full z-[3] block h-11 w-full -translate-y-px">
        <path d={WAVE_DOWN} fill={AUDIENCES[AUDIENCES.length - 1].bg} />
      </svg>
      <section aria-label="Who Qrevix is for" className="sticky top-0 flex h-screen flex-col overflow-hidden" style={{ background: current.bg }}>
        <div className="relative flex min-h-0 flex-1 items-center px-16 pt-24">
          {AUDIENCES.map((a, i) => (
            <div
              key={a.id}
              className={`pf-stage-panel absolute inset-x-16 ${i === active ? 'is-active' : ''}`}
              aria-hidden={i !== active}
              // Hidden panels must not take focus or clicks.
              {...(i !== active ? { inert: '' as unknown as boolean } : {})}
            >
              <Panel a={a} mascotWidth={250} />
            </div>
          ))}
        </div>
        <div role="group" aria-label="Choose who it is for" className="relative z-[1] flex flex-none justify-center gap-4 px-16 pb-10 pt-4">
          {AUDIENCES.map((a, i) => {
            const on = i === active;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() => goTo(i)}
                className="pf-h min-h-[60px] min-w-[200px] rounded-[12px] border-[3px] border-[#052624] px-6 text-[22px] transition-[transform,box-shadow] duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#052624]"
                style={{
                  background: on ? '#FFF6E2' : a.bg,
                  color: !on && a.bg === TEAL ? '#FFF6E2' : '#052624',
                  boxShadow: on ? '0 0 0 #052624' : '5px 5px 0 #052624',
                  transform: on ? 'translate(5px, 5px)' : 'none',
                }}
              >
                {a.tab}
              </button>
            );
          })}
        </div>
        {flood && next && (
          <div key={`${flood.to}-${flood.dir}`} className="pf-flood" data-dir={flood.dir} aria-hidden="true">
            <div className="pf-flood-fill" style={{ background: next.bg }} />
            <svg viewBox="0 0 1440 140" preserveAspectRatio="none">
              <path d={FLOOD_WAVE} transform="translate(0 24)" fill={`color-mix(in srgb, ${next.bg} 78%, #052624)`} />
              <path d={FLOOD_WAVE} fill={next.bg} />
            </svg>
          </div>
        )}
      </section>
    </div>
  );
}
