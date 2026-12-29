import { LoadingCard, PageLoading } from '@/components/storefront/playful/page-loading';
import { Zoom } from '@/components/storefront/playful/mascots';

export default function OrderDetailLoading() {
  return (
    <PageLoading bg="#F7A873" kicker="Your order" title="One moment." sub="We are finding your order." art={<Zoom width={250} />}>
      <div className="flex flex-col gap-10">
        <LoadingCard lines={1} />
        <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
          <LoadingCard className="flex-[1_1_320px]" />
          <LoadingCard className="flex-[1_1_280px] md:max-w-[440px]" />
        </div>
      </div>
    </PageLoading>
  );
}
