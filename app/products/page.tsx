import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { ProductsListClient } from './products-list-client';

export const dynamic = 'force-dynamic';

export default function ProductsPage() {
  return (
    <PlayfulShell>
      <ProductsListClient />
    </PlayfulShell>
  );
}
