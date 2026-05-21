import Link from 'next/link';
import { HelpCircle, Package, Store } from 'lucide-react';
import { PincodePopover } from './pincode-popover';
import { AnnouncementsTicker } from './announcements-ticker';
import { LanguageSwitcher } from './language-switcher';
import { getPincode } from '@/lib/pincode';
import { getActiveAnnouncements } from '@/lib/cms';

const FALLBACK_ANNOUNCEMENTS = [
  'GST invoice available on request',
  'Free delivery on orders above ₹2,000',
  'Same-day delivery in Hyderabad on fresh produce',
  'Bulk pricing unlocked from 10 units',
];

export async function UtilityBar() {
  const [pincode, cmsMessages] = await Promise.all([
    getPincode(),
    getActiveAnnouncements(),
  ]);
  const messages =
    cmsMessages.length > 0 ? cmsMessages : FALLBACK_ANNOUNCEMENTS;

  return (
    <div className="hidden border-b border-border/60 bg-secondary/30 md:block">
      <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <PincodePopover initialPincode={pincode} />

        <div className="hidden flex-1 justify-center lg:flex">
          <AnnouncementsTicker messages={messages} />
        </div>

        <div className="flex items-center gap-4 text-xs">
          <Link
            href="#"
            className="inline-flex items-center gap-1 font-medium text-foreground/70 transition-colors hover:text-primary"
          >
            <Store className="h-3.5 w-3.5" />
            Sell on Qrevix
          </Link>
          <Link
            href="#"
            className="inline-flex items-center gap-1 font-medium text-foreground/70 transition-colors hover:text-primary"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Help
          </Link>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1 font-medium text-foreground/70 transition-colors hover:text-primary"
          >
            <Package className="h-3.5 w-3.5" />
            Track Order
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
