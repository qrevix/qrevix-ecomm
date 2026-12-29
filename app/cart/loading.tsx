import { LoadingBar, LoadingCard, PageLoading } from '@/components/storefront/playful/page-loading';
import { Jhola } from '@/components/storefront/playful/mascots';

export default function CartLoading() {
  return (
    <PageLoading bg="#FFC387" kicker="Your bag" title="Your bag." sub="We are getting your bag ready." art={<Jhola width={190} />}>
      <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
        <div className="min-w-0 flex-[1_1_560px] border-t-[3px] border-[#14110F]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-5 border-b-2 border-[#D8D2C2] py-[22px]">
              <LoadingBar className="h-[88px] w-[88px] flex-none !rounded-xl" />
              <div className="flex flex-1 flex-col gap-3">
                <LoadingBar className="h-6 w-2/3" />
                <LoadingBar className="h-4 w-1/3" />
              </div>
            </div>
          ))}
        </div>
        <LoadingCard className="w-full max-w-[440px] flex-[1_1_340px] !bg-[#FFF8EA]" />
      </div>
    </PageLoading>
  );
}
