'use client';

import { useEffect, useRef } from 'react';

/** How fast the smear fades: the share of ink removed on every frame. */
const FADE = 0.045;
/** Widest the smear gets, in pixels, when the mouse moves fast. */
const MAX_WIDTH = 46;

/**
 * A soft ink smear that follows the mouse and fades away, drawn over the
 * page background. It is decoration only: it ignores clicks, and it is off
 * on touch screens and for people who ask for reduced motion.
 */
export function InkTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return;

    let frame = 0;
    let idleFrames = 0;
    let last: { x: number; y: number } | null = null;
    let width = 8;

    const resize = () => {
      // Half resolution is enough for a blurred smear and keeps it cheap.
      canvas.width = Math.ceil(window.innerWidth / 2);
      canvas.height = Math.ceil(window.innerHeight / 2);
      ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    };

    const tick = () => {
      // Wipe a little of everything each frame, so old ink fades out.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${FADE})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = 'source-over';
      idleFrames += 1;
      if (idleFrames > 140) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = { x: e.clientX, y: e.clientY };
      if (last) {
        const speed = Math.hypot(p.x - last.x, p.y - last.y);
        // Ease the width towards the speed, so the smear swells and thins.
        width += (Math.min(MAX_WIDTH, 8 + speed * 0.9) - width) * 0.25;
        ctx.strokeStyle = 'rgba(92, 38, 0, 0.5)';
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      last = p;
      idleFrames = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      last = null;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pf-ink" />;
}
