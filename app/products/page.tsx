import { Suspense } from 'react';
import { PlayfulShell } from '@/components/storefront/playful/playful-shell';
import { ShopCategories } from '@/components/storefront/playful/shop-categories';
import { ProductsListClient } from './products-list-client';

export const dynamic = 'force-dynamic';

export default function ProductsPage() {
  return (
    <PlayfulShell
      footerExtra={
        <Suspense fallback={null}>
          <ShopCategories />
        </Suspense>
      }
    >
      <ProductsListClient />
    </PlayfulShell>
  );
}
