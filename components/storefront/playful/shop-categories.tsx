import Image from 'next/image';
import Link from 'next/link';
import { fetchShopCategories, type ShopCategory } from '@/lib/shop-categories';
import { PfArrow } from './ui';

const COLOURS = ['#8FCBEF', '#FFD25E', '#F58C7C', '#FFC387'];
const TILTS = ['-rotate-[0.7deg]', 'rotate-[0.6deg]', '-rotate-[0.5deg]', 'rotate-[0.7deg]'];

/** The category cards. Each one opens the shop with only that category. */
export function ShopCategoryCards({ categories }: { categories: ShopCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <section
      aria-labelledby="shop-categories-title"
      className="flex flex-col gap-8 border-t-[3px] border-dashed border-[#14110F] pt-12 md:pt-16"
    >
      <div className="flex flex-col gap-3">
        <h2 id="shop-categories-title" className="pf-h text-[clamp(36px,5vw,64px)]">
          Shop by category.
        </h2>
        <p className="m-0 text-[20px] font-semibold leading-7">Pick one to see everything in it.</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-9 p-0 lg:grid-cols-2 xl:grid-cols-3">
        {categories.map((c, i) => (
          <li key={c.id} className="min-w-0">
            <Link
              href={`/products?category=${encodeURIComponent(c.slug)}`}
              className={`pf-card flex h-full items-center gap-4 p-4 text-[#14110F] no-underline transition-transform duration-150 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${TILTS[i % TILTS.length]}`}
              style={{ background: COLOURS[i % COLOURS.length] }}
            >
              <span className="relative block h-[88px] w-[88px] flex-none overflow-hidden rounded-xl border-[3px] border-[#14110F] bg-[#FFF1CF]">
                {c.imageUrl && <Image src={c.imageUrl} alt="" fill loading="lazy" sizes="88px" className="object-cover object-center" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="pf-h break-words text-[21px] xl:text-[24px]">{c.name}</span>
                <span className="flex items-center justify-between gap-3 text-[18px] font-semibold leading-6">
                  <span>
                    {c.count} {c.count === 1 ? 'item' : 'items'}
                  </span>
                  <PfArrow />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Shop by category" on the shop page, read from the database. */
export async function ShopCategories() {
  return <ShopCategoryCards categories={await fetchShopCategories()} />;
}
