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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/50 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.06)] md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex h-14 max-w-lg items-stretch justify-around px-1">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className={cn('h-5 w-5', active && 'stroke-[2.5px]')} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
