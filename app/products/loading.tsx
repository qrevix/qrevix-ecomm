import { PlayfulShell, PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { ShopGridSkeleton } from '@/components/storefront/playful/shop-skeleton';
import { Jhola } from '@/components/storefront/playful/mascots';

export default function ProductsLoading() {
  return (
    <PlayfulShell>
      <PageBand
        bg="#58C232"
        kicker="Shop"
        title="Everything we sell."
        sub="Pick what you need. Buy more and the price drops."
        art={<Jhola width={190} move="dance" />}
      />
      <PageBody>
        <p role="status" className="sr-only">
          Loading the shop
        </p>
        <ShopGridSkeleton />
      </PageBody>
    </PlayfulShell>
  );
}
