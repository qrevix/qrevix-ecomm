import { Suspense } from 'react';
import { Navbar } from '@/components/storefront/navbar';
import { HeroCarousel } from '@/components/storefront/hero-carousel';
import { CategoryRail } from '@/components/storefront/category-rail';
import { TrustStrip } from '@/components/storefront/trust-strip';
import { Footer } from '@/components/storefront/footer';
import { RailSkeleton } from '@/components/storefront/skeletons';
import { MobileHomeCategoryChips } from '@/components/storefront/mobile-home-category-chips';
import { HomeHero } from '@/components/storefront/home-hero';
import { RevealOnScroll } from '@/components/storefront/reveal-on-scroll';
import { getPincode } from '@/lib/pincode';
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
  const [cmsSlides, categories, pincode] = await Promise.all([
    getActiveHeroSlides(),
    getHomeCategories(),
    getPincode(),
  ]);

  return (
    <>
      <RevealOnScroll>
        <Navbar />
      </RevealOnScroll>

      <HomeHero pincode={pincode} />

      <MobileHomeCategoryChips />

      {cmsSlides.length > 0 && (
        <div className="mx-auto max-w-[1280px] px-4 pt-5 md:px-6 md:pt-8">
          <HeroCarousel slides={cmsSlides} />
        </div>
      )}

      <main className="space-y-8 py-6 max-md:pb-24 md:mx-auto md:max-w-[1280px] md:space-y-10 md:py-10">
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
