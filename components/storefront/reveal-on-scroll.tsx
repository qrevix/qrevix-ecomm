'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * Keeps the regular site header out of the way while the full-screen home
 * hero is showing, then slides it in (fixed to the top) once the visitor has
 * scrolled most of the hero away.
 */
export function RevealOnScroll({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      // `inert` keeps the hidden header out of the tab order.
      {...(shown ? {} : { inert: '' as unknown as undefined })}
      aria-hidden={!shown}
      className={`fixed inset-x-0 top-0 z-40 transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
        shown ? 'visible translate-y-0' : 'invisible -translate-y-full'
      }`}
    >
      {children}
    </div>
  );
}
