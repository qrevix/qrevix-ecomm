import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = 'View all',
}: Props) {
  return (
    <div className="mb-3 flex flex-col items-start justify-between gap-2 sm:mb-4 sm:flex-row sm:items-end md:mb-5">
      <div>
        {eyebrow && (
          <p className="hidden text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground md:block">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-0 font-display text-lg font-semibold tracking-[-0.01em] text-foreground md:mt-1 md:text-2xl lg:text-[28px] lg:leading-[34px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-[15px] leading-[22px] text-muted-foreground line-clamp-2">{subtitle}</p>
        )}
      </div>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          prefetch
          className="inline-flex h-11 shrink-0 items-center gap-1.5 text-[15px] font-semibold text-foreground hover:underline focus-visible:outline-none focus-visible:shadow-q-focus rounded-full"
        >
          {viewAllLabel === 'View all' ? 'See all' : viewAllLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
