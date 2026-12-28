import { LoadingBar, LoadingCard, PageLoading } from '@/components/storefront/playful/page-loading';
import { BoxMascot } from '@/components/storefront/playful/mascots';

export default function ProfileLoading() {
  return (
    <PageLoading
      kicker="Your account"
      title="Your account."
      sub="Your details, GST numbers and saved lists are all here."
      art={<BoxMascot width={172} />}
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <LoadingCard lines={4} />
        <div className="flex flex-col gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="pf-card flex min-h-[96px] flex-col justify-center gap-3 px-6 py-5">
              <LoadingBar className="h-6 w-1/2" />
              <LoadingBar className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </PageLoading>
  );
}
