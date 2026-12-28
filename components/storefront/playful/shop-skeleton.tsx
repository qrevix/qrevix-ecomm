/** Placeholder cards shown while the shop grid loads. */
export function ShopGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="pf-card flex flex-col gap-3.5 px-4 pb-[22px] pt-4">
          <div className="aspect-square animate-pulse rounded-xl border-[3px] border-[#052624] bg-[#FBF0D8]" />
          <div className="h-6 w-4/5 animate-pulse rounded bg-[#E6EBE1]" />
          <div className="h-8 w-1/2 animate-pulse rounded bg-[#E6EBE1]" />
          <div className="h-[52px] animate-pulse rounded-full bg-[#E6EBE1]" />
        </div>
      ))}
    </div>
  );
}
