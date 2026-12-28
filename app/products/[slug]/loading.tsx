import { PlayfulShell } from '@/components/storefront/playful/playful-shell';

const BAR = 'animate-pulse rounded bg-[#E6EBE1]';

export default function ProductLoading() {
  return (
    <PlayfulShell>
      <section className="box-border bg-[#FFFCF4] px-5 pb-20 pt-[116px] md:px-16 md:pb-24 md:pt-[136px]">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden="true" className="mx-auto max-w-[1280px]">
          <div className={`h-6 w-56 max-w-full ${BAR}`} />
          <div className="mt-9 flex flex-wrap items-start gap-x-[72px] gap-y-12">
            <div className="mx-auto w-full max-w-[480px] flex-[0_1_480px]">
              <div className="-rotate-[1.5deg] border-[3px] border-[#052624] bg-white p-3 shadow-[8px_8px_0_#052624] sm:p-4 sm:shadow-[12px_12px_0_#052624]">
                <div className="aspect-square w-full animate-pulse bg-[#FBF0D8]" />
              </div>
            </div>
            <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-[22px]">
              <div className={`h-14 w-4/5 ${BAR}`} />
              <div className={`h-9 w-2/3 ${BAR}`} />
              <div className={`h-14 w-1/2 ${BAR}`} />
              <div className="h-40 animate-pulse rounded-[14px] border-[3px] border-[#052624] bg-white" />
              <div className="h-[68px] animate-pulse rounded-full bg-[#E6EBE1]" />
            </div>
          </div>
        </div>
      </section>
    </PlayfulShell>
  );
}
