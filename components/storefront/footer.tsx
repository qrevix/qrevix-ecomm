import Link from 'next/link';
import { Leaf, Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';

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
    title: 'Sell',
    links: [
      { label: 'Become a supplier', href: '#' },
      { label: 'Supplier login', href: '#' },
      { label: 'Partner program', href: '#' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact', href: '#' },
      { label: 'FAQ', href: '#' },
      { label: 'Returns', href: '#' },
      { label: 'Shipping', href: '#' },
      { label: 'Track order', href: '/orders' },
      { label: 'GST help', href: '#' },
    ],
  },
  {
    title: 'Qrevix',
    links: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Press', href: '#' },
      { label: 'Blog', href: '#' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"
              >
                <Leaf className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">
                Qrev<span className="text-primary">ix</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              India&apos;s B2B marketplace for kiranas, restaurants, hotels, PGs and
              caterers. Vegetables, fruits, dairy, cakes &amp; electronics.
              Powered by Qrevix.
            </p>
            <div className="mt-4 flex gap-2">
              {[
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Linkedin, label: 'LinkedIn' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={`Qrevix on ${label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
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

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 md:flex-row md:items-center">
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
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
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
