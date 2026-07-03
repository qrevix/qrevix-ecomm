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
          <p className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-primary md:block">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-0 font-display text-lg font-bold tracking-tight text-foreground md:mt-1 md:text-2xl lg:text-[1.75rem] lg:leading-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          prefetch
          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-primary hover:underline md:text-sm"
        >
          See all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
