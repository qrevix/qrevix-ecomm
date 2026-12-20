'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, RotateCcw, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  {
    href: '/products',
    label: 'Categories',
    icon: LayoutGrid,
    match: (p: string) => p.startsWith('/products'),
  },
  {
    href: '/orders',
    label: 'Buy Again',
    icon: RotateCcw,
    match: (p: string) => p.startsWith('/orders'),
  },
  {
    href: '/profile',
    label: 'Profile',
    icon: User,
    match: (p: string) => p.startsWith('/profile'),
  },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname === '/cart' || pathname.startsWith('/checkout')) return null;
  if (pathname.startsWith('/sign-in') || pathname.startsWith('/sign-up')) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-q-xl bg-white pb-[env(safe-area-inset-bottom)] shadow-q-nav md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex h-[72px] max-w-lg items-stretch justify-around px-1">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] transition-colors',
                active ? 'font-semibold text-ink-900' : 'font-medium text-muted-foreground'
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
              {tab.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute right-[calc(50%-16px)] top-2.5 h-[7px] w-[7px] rounded-full bg-turmeric-500"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
