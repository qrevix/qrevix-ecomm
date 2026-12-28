import { PageLoading } from '@/components/storefront/playful/page-loading';
import { OrdersListSkeleton } from '@/components/storefront/playful/orders-shared';
import { Zoom } from '@/components/storefront/playful/mascots';

export default function OrdersLoading() {
  return (
    <PageLoading bg="#FF6B1A"
      kicker="My orders"
      title="Your orders."
      sub="See where your boxes are, or order the same again."
      art={<Zoom width={250} />}
    >
      <OrdersListSkeleton />
    </PageLoading>
  );
}
