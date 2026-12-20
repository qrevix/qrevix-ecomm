import { cn } from '@/lib/utils';

/**
 * The Qrevix "network q": seven nodes in a ring with the bottom-right
 * position empty, and one turmeric node leaving on a short connector.
 * See Qrevix Design System › Logo.
 */
export function QrevixMark({
  className,
  tone = 'ink',
}: {
  className?: string;
  /** ink: charcoal nodes for light surfaces. bone: reversed, for ink surfaces. */
  tone?: 'ink' | 'bone';
}) {
  const node = tone === 'bone' ? '#F5F3EE' : '#17171B';
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('h-10 w-10 shrink-0', className)}
      aria-hidden="true"
      focusable="false"
    >
      <g fill={node}>
        <circle cx="29" cy="18" r="3.2" />
        <circle cx="25.8" cy="10.2" r="3.2" />
        <circle cx="18" cy="7" r="3.2" />
        <circle cx="10.2" cy="10.2" r="3.2" />
        <circle cx="7" cy="18" r="3.2" />
        <circle cx="10.2" cy="25.8" r="3.2" />
        <circle cx="18" cy="29" r="3.2" />
      </g>
      <line
        x1="24"
        y1="24"
        x2="30.5"
        y2="30.5"
        stroke={node}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="33.5" cy="33.5" r="4" fill="#E3A82B" />
    </svg>
  );
}

/** Horizontal lockup: mark + lowercase "qrevix" in Sora with COMMERCE beneath. */
export function QrevixLockup({
  className,
  tone = 'ink',
  compact = false,
}: {
  className?: string;
  tone?: 'ink' | 'bone';
  /** Smaller lockup for tight headers. */
  compact?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <QrevixMark tone={tone} className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className="flex flex-col gap-0.5">
        <span
          className={cn(
            'font-display font-semibold leading-none tracking-[-0.02em]',
            compact ? 'text-xl' : 'text-2xl',
            tone === 'bone' ? 'text-bone' : 'text-ink-900'
          )}
        >
          qrevix
        </span>
        <span className="text-[9px] font-semibold leading-none tracking-[0.32em] text-turmeric-600">
          COMMERCE
        </span>
      </span>
    </span>
  );
}
