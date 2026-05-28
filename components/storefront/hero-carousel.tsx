'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export type HeroSlide = {
  id: string;
  headline: string;
  subText: string;
  ctaText: string;
  ctaHref: string;
  imageDesktop: string;
  imageMobile?: string;
};

const DEMO_SLIDES: HeroSlide[] = [
  {
    id: 'fresh',
    headline: 'Fresh today, in your kitchen tomorrow',
    subText:
      'Bulk vegetables, fruits and dairy graded for restaurants and kiranas. Same-day cutoff at 8 PM.',
    ctaText: 'Shop fresh produce',
    ctaHref: '/products?category=vegetables',
    imageDesktop:
      'https://images.pexels.com/photos/1414651/pexels-photo-1414651.jpeg?auto=compress&cs=tinysrgb&w=1600',
  },
  {
    id: 'bulk',
    headline: 'Buy more, pay less — automatic bulk pricing',
    subText:
      'Tiered pricing kicks in from 10 units. GST invoice on every order.',
    ctaText: 'Browse bulk deals',
    ctaHref: '/products',
    imageDesktop:
      'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg?auto=compress&cs=tinysrgb&w=1600',
  },
  {
    id: 'electronics',
    headline: 'Stock your office in one order',
    subText:
      'Printers, routers, monitors and lighting from verified brands — invoiced with full GST.',
    ctaText: 'Shop electronics',
    ctaHref: '/products?category=electronics',
    imageDesktop:
      'https://images.pexels.com/photos/1029757/pexels-photo-1029757.jpeg?auto=compress&cs=tinysrgb&w=1600',
  },
];

export function HeroCarousel({ slides }: { slides?: HeroSlide[] }) {
  const items =
    slides && slides.length > 0
      ? slides
      : slides === undefined
        ? DEMO_SLIDES
        : [];
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [pauseHover, setPauseHover] = useState(false);
  const [pauseFocus, setPauseFocus] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIdx(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    if (reduceMotion) return;
    if (pauseHover || pauseFocus) return;
    if (items.length <= 1) return;
    const t = setInterval(() => emblaApi.scrollNext(), 6000);
    return () => clearInterval(t);
  }, [emblaApi, pauseHover, pauseFocus, reduceMotion, items.length]);

  function handleKey(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollNext();
    }
  }

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Featured promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setPauseHover(true)}
      onMouseLeave={() => setPauseHover(false)}
      onFocus={() => setPauseFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPauseFocus(false);
        }
      }}
      onKeyDown={handleKey}
      tabIndex={0}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-primary/40 max-lg:overflow-hidden max-lg:rounded-xl"
    >
      <div className="overflow-hidden max-lg:rounded-xl" ref={emblaRef}>
        <div className="flex">
          {items.map((slide, i) => (
            <div
              key={slide.id}
              className="relative aspect-[2.15/1] min-w-0 flex-[0_0_100%] sm:aspect-[16/7] md:aspect-[16/6] lg:aspect-[16/5]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              aria-hidden={i !== selectedIdx}
            >
              {slide.imageMobile ? (
                <>
                  <Image
                    src={slide.imageMobile}
                    alt=""
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="object-cover sm:hidden"
                    aria-hidden
                  />
                  <Image
                    src={slide.imageDesktop}
                    alt=""
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="hidden object-cover sm:block"
                    aria-hidden
                  />
                </>
              ) : (
                <Image
                  src={slide.imageDesktop}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover"
                  aria-hidden
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-r from-foreground/50 to-transparent lg:from-foreground/85 lg:to-foreground/30"
                aria-hidden
              />
              <Link
                href={slide.ctaHref}
                className="absolute inset-0 z-[1] lg:pointer-events-none"
                aria-label={slide.headline}
              />
              <div className="absolute inset-0 hidden items-center lg:flex">
                <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
                  <div className="max-w-xl text-white">
                    <h2 className="font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl md:text-4xl lg:text-5xl">
                      {slide.headline}
                    </h2>
                    <p className="mt-3 text-sm text-white/90 sm:text-base">
                      {slide.subText}
                    </p>
                    <Link
                      href={slide.ctaHref}
                      className="mt-5 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      {slide.ctaText}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-foreground shadow transition-all hover:bg-white md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-foreground shadow transition-all hover:bg-white md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5 lg:bottom-3">
            {items.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === selectedIdx}
                onClick={() => emblaApi?.scrollTo(i)}
                className={`h-1.5 rounded-full bg-white/70 transition-all ${
                  i === selectedIdx ? 'w-6 bg-white' : 'w-1.5'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
