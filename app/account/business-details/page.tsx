import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { BusinessDetailsClient } from './business-details-client';

export const dynamic = 'force-dynamic';

export default function BusinessDetailsPage() {
  return (
    <PlayfulShell>
      <BusinessDetailsClient />
    </PlayfulShell>
  );
}
