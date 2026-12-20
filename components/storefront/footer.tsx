import Link from 'next/link';
import { Instagram } from 'lucide-react';
import { QrevixLockup } from './qrevix-logo';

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
    <footer className="bg-surface-1 lg:mt-6">
      <div className="mx-auto max-w-[1280px] px-6 py-12">
        <div className="grid gap-8 md:grid-cols-[1.5fr_repeat(2,1fr)] lg:gap-12">
          <div>
            <Link href="/" className="inline-flex rounded-xl focus-visible:outline-none focus-visible:shadow-q-focus" aria-label="Qrevix home">
              <QrevixLockup />
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground lg:max-w-sm lg:text-[15px]">
              Wholesale for Hyderabad&apos;s kitchens and counters: kirana stores,
              restaurants, hotels, PGs and caterers. Same-day delivery, bulk
              pricing and GST invoices.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href="https://www.instagram.com/qrevix_solutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Qrevix on Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-foreground shadow-q-sm transition-colors hover:bg-ink-50"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm font-medium text-foreground transition-colors hover:text-ink-600 hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-input/70 pt-6 lg:mt-12 lg:pt-7">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Qrevix. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
