import { OrdersLoadingSkeleton } from '@/components/storefront/skeletons';

export default function OrdersLoading() {
  return (
    <div className="min-h-screen bg-background">
      <OrdersLoadingSkeleton />
    </div>
  );
}
