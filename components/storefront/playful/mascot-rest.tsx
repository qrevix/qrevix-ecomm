'use client';

import { useEffect } from 'react';

/** How long a character stays still before it plays again. */
const REST_MS = 15000;

/** Our own looping movements (not the one-off entrance animations). */
function isMove(name: string) {
  // Blinking is left out, so a slow blink does not delay the rest.
  return name.startsWith('pf-') && !name.startsWith('pf-enter') && !name.includes('blink');
}

/**
 * Characters play their movement three times (set in playful.css) and stop.
 * When every part of one drawing has stopped, this waits 15 seconds and
 * starts that drawing again.
 */
export function MascotRest() {
  useEffect(() => {
    const timers = new Map<Element, number>();

    const onEnd = (e: AnimationEvent) => {
      if (!isMove(e.animationName) || !(e.target instanceof Element)) return;
      const root = e.target.closest('.pf-foot-van, svg') ?? e.target;
      if (timers.has(root)) return;

      const stillPlaying = root.getAnimations({ subtree: true }).some((a) => {
        if (!(a instanceof CSSAnimation) || !isMove(a.animationName)) return false;
        if (a.effect?.getComputedTiming().iterations === Infinity) return false;
        return a.playState === 'running';
      });
      if (stillPlaying) return;

      timers.set(
        root,
        window.setTimeout(() => {
          timers.delete(root);
          // Switch the animations off and on again so they start over.
          root.setAttribute('data-rest', '');
          void document.body.offsetWidth;
          root.removeAttribute('data-rest');
        }, REST_MS)
      );
    };

    document.addEventListener('animationend', onEnd);
    return () => {
      document.removeEventListener('animationend', onEnd);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return null;
}
