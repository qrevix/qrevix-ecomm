import { LoadingCard, PageLoading } from '@/components/storefront/playful/page-loading';
import { Zoom } from '@/components/storefront/playful/mascots';

export default function CheckoutLoading() {
  return (
    <PageLoading
      bg="#FFD25E"
      kicker="Checkout"
      title="Almost done."
      sub="Tell us where to bring your order."
      art={<Zoom width={250} />}
    >
      <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-8">
          <LoadingCard lines={2} />
          <LoadingCard lines={3} />
        </div>
        <LoadingCard className="w-full max-w-[440px] flex-[1_1_340px] !bg-[#FFF8EA]" />
      </div>
    </PageLoading>
  );
}
