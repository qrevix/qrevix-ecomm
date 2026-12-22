'use client';

import { useEffect, useLayoutEffect } from 'react';
import Lenis from 'lenis';

/** How long the hero waits before opening the door by itself. */
const AUTO_OPEN_MS = 2400;

/**
 * Runs the home page's scroll motion. Each `[data-fx-section]` gets the
 * `fx-in` class the first time it scrolls into view, which plays the
 * `[data-fx]` reveals inside it. The hero also gets `fx-open` on the first
 * scroll (or after a short wait), which opens the door.
 *
 * The `fx-on` class on <html> is set by a tiny inline script on the page, so
 * nothing is hidden if scripts do not run.
 */
export function ScrollFx() {
  // The reveals hide things until this component shows them, so the switch
  // must be on only while this component is on the page. Without the
  // clean-up, going from the home page to another page left the footer's
  // words hidden for good: an empty cream block.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('fx-on');
    return () => root.classList.remove('fx-on');
  }, []);

  // Weighted, eased scrolling with a mouse wheel, like the reference site.
  // Touch screens keep their own scrolling, and so do people who ask for
  // reduced motion. The stage reads the instance from window.__lenis.
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return;
    const lenis = new Lenis({ lerp: 0.1, autoRaf: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-fx-section]'));
    const hero = document.querySelector<HTMLElement>('.fx-hero');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('fx-in');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
    );
    sections.forEach((s) => io.observe(s));

    const open = () => {
      hero?.classList.add('fx-open');
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
    const onScroll = () => {
      if (window.scrollY > 4) open();
    };
    const timer = window.setTimeout(open, AUTO_OPEN_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
