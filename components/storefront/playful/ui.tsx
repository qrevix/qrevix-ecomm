import Link from 'next/link';
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

type Tone = 'yellow' | 'teal' | 'white' | 'cream';
type Size = 'sm' | 'md' | 'lg';

function buttonClass(tone: Tone, size: Size, className?: string) {
  return [
    'pf-button',
    tone !== 'yellow' && `pf-button-${tone}`,
    size !== 'md' && `pf-button-${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function PfArrow() {
  return (
    <svg width="40" height="20" viewBox="0 0 44 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10h38M32 3l8 7-8 7" />
    </svg>
  );
}

interface PfButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  size?: Size;
  arrow?: boolean;
}

/** Pill button. Tones: yellow (default, the main button), teal, white, cream. */
export function PfButton({ tone = 'yellow', size = 'md', arrow = false, className, children, type = 'button', ...rest }: PfButtonProps) {
  return (
    <button type={type} className={buttonClass(tone, size, className)} {...rest}>
      {children}
      {arrow && <PfArrow />}
    </button>
  );
}

/** Same look as PfButton, for navigation. */
export function PfLinkButton({
  href,
  tone = 'yellow',
  size = 'md',
  arrow = false,
  className,
  style,
  children,
}: {
  href: string;
  tone?: Tone;
  size?: Size;
  arrow?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(tone, size, className)} style={style}>
      {children}
      {arrow && <PfArrow />}
    </Link>
  );
}

/** Round minus / number / plus control. */
export function PfStepper({
  value,
  onDecrease,
  onIncrease,
  canDecrease = true,
  canIncrease = true,
  unit = 'box',
}: {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  canIncrease?: boolean;
  unit?: string;
}) {
  return (
    <div className="inline-flex h-[52px] flex-none items-center rounded-full border-[3px] border-[#052624] bg-white">
      <button type="button" className="pf-step" aria-label={`One ${unit} less`} onClick={onDecrease} disabled={!canDecrease}>
        &minus;
      </button>
      <span className="min-w-[44px] text-center text-[20px] font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" className="pf-step" aria-label={`One ${unit} more`} onClick={onIncrease} disabled={!canIncrease}>
        +
      </button>
    </div>
  );
}

/** Small pill label. Pass a background colour to change it from yellow. */
export function PfChip({ children, bg }: { children: ReactNode; bg?: string }) {
  return (
    <span className="pf-chip" style={bg ? { background: bg } : undefined}>
      {children}
    </span>
  );
}

/** One "label ..... value" line of a bill. */
export function PfBillRow({ label, value, big = false }: { label: ReactNode; value: ReactNode; big?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 leading-[1.3] ${big ? 'text-[24px] font-bold' : 'text-[19px] font-semibold'}`}>
      <span>{label}</span>
      <span className="text-right font-bold">{value}</span>
    </div>
  );
}

/** White card with a numbered heading, used for form steps. */
export function PfStepCard({ step, title, children }: { step?: number; title: string; children: ReactNode }) {
  return (
    <div className="pf-card flex flex-col gap-5 p-5 md:p-7">
      <div className="flex items-center gap-3.5">
        {step !== undefined && (
          <span className="pf-h flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#0D5E5B] text-[22px] text-[#FFF6E2]">
            {step}
          </span>
        )}
        <h2 className="pf-h text-[24px] md:text-[28px]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function rupees(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

/** "box" + 2 -> "boxes". Units like kg stay as they are. */
export function pluralUnit(unit: string, n: number) {
  if (n === 1) return unit;
  if (/^(kg|g|ml|l|ltr|pcs)$/i.test(unit)) return unit;
  return /(x|s|ch|sh)$/i.test(unit) ? `${unit}es` : `${unit}s`;
}
