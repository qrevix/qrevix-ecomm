import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';
import { serializeProduct } from '@/lib/serialize';
import { etaFor, getPincode } from '@/lib/pincode';
import { ProductCard } from './product-card';
import { SectionHeader } from './section-header';

interface Props {
  categorySlug: string;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  limit?: number;
  mobileTitleOverride?: string;
}

async function fetchRail(categorySlug: string, limit: number) {
  try {
    await connectToDatabase();
    const cat = await Category.findOne({ slug: categorySlug }).lean();
    if (!cat) return null;
    const docs = await Product.find({ categoryId: (cat as any)._id.toString(), deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return {
      categoryName: (cat as any).name,
      products: (docs as any[]).map((p) => serializeProduct(p)),
    };
  } catch {
    return null;
  }
}

export async function CategoryRail({
  categorySlug,
  title,
  eyebrow,
  subtitle,
  limit = 12,
  mobileTitleOverride,
}: Props) {
  const data = await fetchRail(categorySlug, limit);
  if (!data || data.products.length === 0) return null;
  const pincode = await getPincode();
  const mobileTitle = mobileTitleOverride || data.categoryName;
  const mobileProducts = data.products.slice(0, 6);

  return (
    <section className="mx-auto max-w-[1280px] px-4 md:px-6">
      {/* Phone only */}
      <div className="mb-3 flex items-center justify-between gap-3 md:hidden">
        <div className="min-w-0">
          <h2 className="font-display text-[17px] font-bold leading-[22px] tracking-[-0.01em] text-foreground">
            {mobileTitle}
          </h2>
          {subtitle && (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
        <Link
          href={`/products?category=${categorySlug}`}
          className="inline-flex h-11 shrink-0 items-center gap-0.5 text-[13px] font-semibold text-foreground"
        >
          See all
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Tablet + desktop */}
      <div className="hidden md:block">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          viewAllHref={`/products?category=${categorySlug}`}
        />
      </div>

      {/* Phone: 2-up tiles */}
      <div className="md:hidden">
        <div className="grid grid-cols-2 gap-3">
          {mobileProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              layout="rail"
              etaLabel={etaFor(pincode, p.leadTimeHours, p.deliveryEtaHours).label}
              sizes="50vw"
            />
          ))}
        </div>
      </div>

      {/* Tablet + desktop: responsive product grid */}
      <div className="hidden md:grid md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {data.products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            layout="grid"
            etaLabel={etaFor(pincode, p.leadTimeHours, p.deliveryEtaHours).label}
            sizes="(max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
          />
        ))}
      </div>
    </section>
  );
}
