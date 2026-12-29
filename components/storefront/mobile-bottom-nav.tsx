'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Package, Store, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  { href: '/products', label: 'Shop', icon: Store, match: (p: string) => p.startsWith('/products') },
  { href: '/orders', label: 'My orders', icon: Package, match: (p: string) => p.startsWith('/orders') },
  {
    href: '/profile',
    label: 'Account',
    icon: User,
    match: (p: string) => p.startsWith('/profile') || p.startsWith('/account'),
  },
];

/** Bar at the bottom of the screen on phones. The page you are on is yellow. */
export function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname === '/cart' || pathname.startsWith('/checkout')) return null;
  if (pathname.startsWith('/sign-in') || pathname.startsWith('/sign-up')) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-[#14110F] bg-[#FFF8EA] pb-[env(safe-area-inset-bottom)] text-[#14110F] [font-family:var(--font-grandstander),sans-serif] md:hidden print:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex h-[72px] max-w-lg items-stretch justify-around gap-1 px-2 py-1.5">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[12px] border-[3px] text-[14px] font-bold leading-tight no-underline focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#14110F]',
                active ? 'border-[#14110F] bg-[#FFD25E] text-[#14110F]' : 'border-transparent text-[#14110F]'
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
