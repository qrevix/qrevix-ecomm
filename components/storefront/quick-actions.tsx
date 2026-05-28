import Link from 'next/link';
import { Repeat, Tag, Truck, FileText } from 'lucide-react';

const TILES = [
  {
    title: 'Reorder your last order',
    body: 'One-tap restock from your past delivery',
    href: '/orders',
    icon: Repeat,
  },
  {
    title: "Today's bulk deals",
    body: 'Sharper prices on volume orders',
    href: '/products?featured=true',
    icon: Tag,
  },
  {
    title: 'Same-day delivery',
    body: 'Order fresh produce by 8 PM',
    href: '/products?category=vegetables',
    icon: Truck,
  },
  {
    title: 'Request a quote',
    body: 'For orders above ₹25,000',
    href: '#',
    icon: FileText,
  },
];

export function QuickActions() {
  return (
    <section
      aria-label="Quick actions"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {TILES.map((t) => (
          <Link
            key={t.title}
            href={t.href}
            prefetch
            className="group flex items-start gap-3 rounded-xl border border-border/60 bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
            >
              <t.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                {t.title}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {t.body}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
