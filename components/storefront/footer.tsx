import Link from 'next/link';
import Image from 'next/image';
import { Instagram } from 'lucide-react';

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'All categories', href: '/products' },
      { label: "Today's deals", href: '/products?featured=true' },
      { label: 'New arrivals', href: '/products?newArrival=true' },
      { label: 'Bulk pricing', href: '/products' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track order', href: '/orders' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background lg:mt-6">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.5fr_repeat(2,1fr)] lg:gap-12">
          <div>
            <Link href="/" className="flex items-center gap-2" aria-label="Qrevix home">
              <Image
                src="/Qrevix_logo.png"
                alt="Qrevix"
                width={160}
                height={64}
                className="h-10 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground lg:max-w-sm lg:text-[15px]">
              India&apos;s B2B marketplace for kiranas, restaurants, hotels, PGs and
              caterers. Vegetables, fruits, dairy, cakes &amp; electronics.
              Powered by Qrevix.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href="https://www.instagram.com/qrevix_solutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Qrevix on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 md:flex-row md:items-center lg:mt-12 lg:pt-7">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Niravana Software Services Pvt. Ltd. ·
            GSTIN: 36ABCDE1234F1Z5 ·{' '}
            <Link href="#" className="hover:text-primary">
              Privacy
            </Link>{' '}
            ·{' '}
            <Link href="#" className="hover:text-primary">
              Terms
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="rounded border border-border px-2 py-1">UPI</span>
            <span className="rounded border border-border px-2 py-1">Visa</span>
            <span className="rounded border border-border px-2 py-1">Mastercard</span>
            <span className="rounded border border-border px-2 py-1">RuPay</span>
            <span className="rounded border border-border px-2 py-1">Net Banking</span>
            <span className="rounded border border-border px-2 py-1">Razorpay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
