import { Suspense } from 'react';
import { Navbar } from '@/components/storefront/navbar';
import { HeroCarousel } from '@/components/storefront/hero-carousel';
import { CategoryRail } from '@/components/storefront/category-rail';
import { TrustStrip } from '@/components/storefront/trust-strip';
import { Footer } from '@/components/storefront/footer';
import { RailSkeleton } from '@/components/storefront/skeletons';
import { MobileHomeCategoryChips } from '@/components/storefront/mobile-home-category-chips';
import { getActiveHeroSlides } from '@/lib/cms';
import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';

export const revalidate = 60;

async function getHomeCategories() {
  try {
    await connectToDatabase();
    const cats = await Category.find({ deletedAt: null }).sort({ name: 1 }).lean();
    return (cats as { slug: string; name: string; description?: string }[]).map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description?.trim() || '',
    }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [cmsSlides, categories] = await Promise.all([
    getActiveHeroSlides(),
    getHomeCategories(),
  ]);

  return (
    <>
      <Navbar />

      <MobileHomeCategoryChips />

      <div className="mx-auto max-w-[1440px] px-3 pt-3 md:px-6 md:pt-5 lg:px-8 lg:pt-6">
        {cmsSlides.length > 0 && <HeroCarousel slides={cmsSlides} />}
      </div>

      <main className="space-y-6 bg-white py-3 max-md:pb-20 md:mx-auto md:max-w-[1440px] md:space-y-10 md:px-6 md:py-6 lg:space-y-12 lg:px-8 lg:py-8">
        {categories.map((cat) => (
          <Suspense key={cat.slug} fallback={<RailSkeleton title={cat.name} />}>
            <CategoryRail
              categorySlug={cat.slug}
              title={cat.name}
              subtitle={cat.description || `Shop ${cat.name}`}
            />
          </Suspense>
        ))}
      </main>

      <div className="hidden md:block">
        <TrustStrip />
        <Footer />
      </div>
    </>
  );
}
