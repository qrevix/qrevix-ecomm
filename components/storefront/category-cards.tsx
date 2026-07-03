import Link from 'next/link';
import Image from 'next/image';
import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';
import { SectionHeader } from './section-header';

async function getCategoryCards() {
  try {
    await connectToDatabase();
    const cats = await Category.find({ deletedAt: null }).sort({ name: 1 }).lean();
    const startingPrices: Record<string, number> = {};
    await Promise.all(
      (cats as any[]).map(async (c) => {
        const cheapest = await Product.findOne({ categoryId: c._id.toString(), deletedAt: null })
          .sort({ price: 1 })
          .select('price unit')
          .lean();
        if (cheapest) {
          startingPrices[c.slug] = (cheapest as any).price;
        }
      })
    );
    return (cats as any[])
      .filter((c) => startingPrices[c.slug] != null)
      .map((c) => ({
        id: c._id.toString(),
        name: c.name,
        slug: c.slug,
        imageUrl: c.imageUrl || '',
        startingFrom: startingPrices[c.slug],
      }));
  } catch {
    return [];
  }
}

export async function CategoryCards() {
  const items = await getCategoryCards();
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Shop by category"
        title="Popular categories"
      />
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-1 -mx-1 px-1">
        {items.map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            prefetch
            className="group flex w-16 shrink-0 flex-col items-center gap-1.5 sm:w-[4.5rem]"
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-full border border-border/50 bg-white shadow-sm">
              {c.imageUrl ? (
                <Image
                  src={c.imageUrl}
                  alt=""
                  fill
                  className="object-cover object-center p-0.5 transition-transform duration-300 group-hover:scale-105"
                  sizes="56px"
                  aria-hidden
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-secondary">
                  <span className="text-sm font-bold text-primary">{c.name[0]}</span>
                </div>
              )}
            </div>
            <p className="line-clamp-2 w-full text-center text-[10px] font-semibold leading-tight text-foreground sm:text-[11px]">
              {c.name}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
