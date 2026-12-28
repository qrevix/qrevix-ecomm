import { LoadingCard, PageLoading } from '@/components/storefront/playful/page-loading';
import { BoxMascot } from '@/components/storefront/playful/mascots';

/** Shown for any page that has no loading page of its own. */
export default function Loading() {
  return (
    <PageLoading kicker="Qrevix" title="One moment." sub="We are getting this page ready." art={<BoxMascot width={170} />}>
      <div className="grid gap-8 md:grid-cols-2">
        <LoadingCard />
        <LoadingCard />
      </div>
    </PageLoading>
  );
}
