import { Skeleton } from '@/components/ui/skeleton';
import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GridProps {
  title?: string;
  cols?: number;
  count?: number;
}

export function CardSkeleton() {
  return (
    <>
      <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border/50 bg-card lg:hidden">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-1.5 p-2">
          <Skeleton className="h-2.5 w-1/2" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3.5 w-14" />
        </div>
      </div>
      <div className="hidden h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card lg:flex">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-2 p-3">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
          <div className="flex items-center justify-between pt-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-12" />
          </div>
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 flex-1" />
          </div>
        </div>
      </div>
    </>
  );
}

export function GridSkeleton({ title, cols = 6, count = 6 }: GridProps) {
  void cols;
  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {title && <Skeleton className="mb-5 h-7 w-48" />}
      <div className="product-grid">
        {Array.from({ length: count }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function RailSkeleton({ title }: { title?: string }) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {title && <Skeleton className="mb-5 h-7 w-56" />}
      <div className="-mx-4 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="grid grid-flow-col auto-cols-[60%] gap-3 sm:auto-cols-[33%] md:auto-cols-[25%] lg:auto-cols-[20%] xl:auto-cols-[16.66%]">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoryCardsSkeleton() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      <Skeleton className="mb-5 h-7 w-64" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-border/60 bg-card">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="aspect-[16/7] w-full bg-secondary/40 sm:aspect-[16/6] md:aspect-[16/5]">
      <Skeleton className="h-full w-full rounded-none" />
    </div>
  );
}

function OrderCardShimmer({ index }: { index: number }) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-border/50 bg-card p-5 sm:p-6 animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-500"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="shimmer h-5 w-36 rounded-md" />
            <div className="shimmer h-5 w-16 rounded-full" />
          </div>
          <div className="shimmer h-3.5 w-28 rounded-md" />
          <div className="shimmer h-3.5 w-44 rounded-md" />
        </div>
        <div className="flex items-center gap-2 sm:flex-col sm:items-end">
          <div className="shimmer h-6 w-20 rounded-md" />
          <div className="shimmer h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function OrdersLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="mb-4 shimmer h-9 w-36 rounded-lg" />
        <div className="shimmer h-3 w-16 rounded" />
        <div className="mt-3 shimmer h-8 w-44 rounded-lg" />
        <div className="mt-2 shimmer h-4 w-28 rounded-md" />
      </div>

      <div
        className="mb-8 flex flex-col items-center gap-3 py-2"
        role="status"
        aria-label="Loading orders"
      >
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
          <span
            className={cn(
              'relative flex h-14 w-14 items-center justify-center rounded-full',
              'bg-primary/10 ring-4 ring-primary/5'
            )}
          >
            <Package className="h-7 w-7 text-primary animate-bounce" style={{ animationDuration: '1.4s' }} />
          </span>
        </div>
        <p className="text-sm font-medium text-muted-foreground">Loading your orders…</p>
        <div className="h-1 w-32 overflow-hidden rounded-full bg-primary/10">
          <div className="h-full w-full shimmer rounded-full opacity-90" />
        </div>
      </div>

      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <OrderCardShimmer key={i} index={i} />
        ))}
      </div>
    </div>
  );
}
