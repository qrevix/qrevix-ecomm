import type { ReactNode } from 'react';
import { PageBand, PageBody, PlayfulShell } from './playful-shell';

const BAR = 'animate-pulse rounded bg-[#EFE9DA] motion-reduce:animate-none';

/** One grey block in the shape of what is coming. Set its size with className. */
export function LoadingBar({ className = '' }: { className?: string }) {
  return <div className={`${BAR} ${className}`} />;
}

/** Outlined card with a heading bar and a few lines, for forms and bills. */
export function LoadingCard({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div className={`pf-card flex flex-col gap-5 p-5 md:p-7 ${className}`}>
      <LoadingBar className="h-7 w-1/2" />
      {Array.from({ length: lines }).map((_, i) => (
        <LoadingBar key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

/** Loading page: the real coloured band, with grey blocks where the content will be. */
export function PageLoading({
  bg = '#58C232',
  kicker,
  title,
  sub,
  art,
  children,
}: {
  bg?: string;
  kicker: string;
  title: string;
  sub?: string;
  art?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PlayfulShell>
      <PageBand bg={bg} kicker={kicker} title={title} sub={sub} art={art} />
      <PageBody>
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden="true">{children}</div>
      </PageBody>
    </PlayfulShell>
  );
}
