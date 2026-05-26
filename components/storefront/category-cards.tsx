import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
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
        title="Five categories. One invoice."
      />
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            prefetch
            className="group relative overflow-hidden rounded-xl border border-border/60 bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          >
            <div className="relative aspect-[4/3] bg-secondary">
              {c.imageUrl ? (
                <Image
                  src={c.imageUrl}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 20vw"
                  aria-hidden
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20">
                  <span className="text-3xl font-bold text-primary/40">{c.name[0]}</span>
                </div>
              )}
            </div>
            <div className="flex items-end justify-between gap-2 p-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{c.name}</p>
                {c.startingFrom !== undefined && (
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    From ₹{c.startingFrom}
                  </p>
                )}
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
