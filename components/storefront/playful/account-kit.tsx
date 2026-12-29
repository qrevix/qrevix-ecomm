import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageBand } from './playful-shell';
import { BoxMascot } from './mascots';
import { PfArrow } from './ui';

/** Sky blue top band shared by every account page, with the box mascot. */
export function AccountBand({
  kicker = 'Your account',
  title,
  sub,
  crumb,
}: {
  kicker?: string;
  title: string;
  sub?: ReactNode;
  crumb?: ReactNode;
}) {
  return <PageBand bg="#8FCBEF" kicker={kicker} title={title} sub={sub} crumb={crumb} art={<BoxMascot width={190} />} />;
}

/** "Back to ..." link shown above the band title. */
export function AccountBackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="pf-link inline-flex min-h-[44px] items-center gap-2 text-[18px]">
      <span aria-hidden="true">&larr;</span>
      {children}
    </Link>
  );
}

/** Tilted, coloured card that links to another account area. */
export function AccountLinkCard({
  href,
  title,
  note,
  bg = '#FDE9DC',
  tilt = '-rotate-1',
}: {
  href: string;
  title: string;
  note?: ReactNode;
  bg?: string;
  tilt?: string;
}) {
  return (
    <Link
      href={href}
      className={`pf-card flex min-h-[96px] items-center justify-between gap-4 px-6 py-5 text-[#14110F] no-underline transition-transform hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${tilt}`}
      style={{ background: bg }}
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="pf-h text-[22px] md:text-[24px]">{title}</span>
        {note && <span className="text-[17px] font-semibold leading-6">{note}</span>}
      </span>
      <span className="flex-none">
        <PfArrow />
      </span>
    </Link>
  );
}

/** Dashed box for "nothing here yet" messages. */
export function AccountEmpty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[18px] border-[3px] border-dashed border-[#14110F] bg-[#FFF8EA] px-5 py-10 text-center">
      <p className="pf-h text-[24px]">{title}</p>
      {children}
    </div>
  );
}

/** Pulsing blocks shown while data loads. */
export function AccountLoading({ rows = 2, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label={label}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-[18px] border-[3px] border-[#D8D2C2] bg-[#FFF1CF] motion-reduce:animate-none" />
      ))}
    </div>
  );
}

/** Class names that give a pop-up window (Dialog) the playful card look. */
export const ACCOUNT_DIALOG_CLASS =
  'w-[calc(100%-32px)] rounded-[18px] border-[3px] border-[#14110F] bg-white p-6 text-[#14110F] shadow-[8px_8px_0_#14110F] sm:max-w-md sm:rounded-[18px] [font-family:var(--font-grandstander),sans-serif] [&_button:focus-visible]:outline [&_button:focus-visible]:outline-[3px] [&_button:focus-visible]:outline-offset-[3px] [&_button:focus-visible]:outline-[#14110F]';
