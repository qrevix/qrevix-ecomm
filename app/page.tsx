import { Suspense } from 'react';
import { Navbar } from '@/components/storefront/navbar';
import { HeroCarousel } from '@/components/storefront/hero-carousel';
import { QuickActions } from '@/components/storefront/quick-actions';
import { ReorderRail } from '@/components/storefront/reorder-rail';
import { FeaturedGrid } from '@/components/storefront/featured-grid';
import { CategoryCards } from '@/components/storefront/category-cards';
import { CategoryRail } from '@/components/storefront/category-rail';
import { RecentlyViewedRail } from '@/components/storefront/recently-viewed-rail';
import { YouMightLike } from '@/components/storefront/you-might-like';
import { TrustStrip } from '@/components/storefront/trust-strip';
import { Footer } from '@/components/storefront/footer';
import {
  GridSkeleton,
  RailSkeleton,
  CategoryCardsSkeleton,
} from '@/components/storefront/skeletons';
import { getActiveHeroSlides } from '@/lib/cms';

// Page is dynamic because cookies (pincode) are read inside.
// Each fetch already has its own short revalidate window via the CMS helpers.
export const revalidate = 60;

export default async function HomePage() {
  const cmsSlides = await getActiveHeroSlides();

  return (
    <>
      <Navbar />

      <div className="max-lg:px-3 max-lg:pt-2 lg:pt-0">
        <HeroCarousel slides={cmsSlides.length > 0 ? cmsSlides : undefined} />
      </div>

      <main className="space-y-6 py-4 lg:space-y-10 lg:py-8">
        <div className="max-lg:hidden">
          <QuickActions />
        </div>

        <Suspense fallback={null}>
          {/* Hides automatically when no past orders */}
          <ReorderRail />
        </Suspense>

        <Suspense fallback={<CategoryCardsSkeleton />}>
          <div className="max-lg:-mt-2">
            <CategoryCards />
          </div>
        </Suspense>

        <Suspense fallback={<GridSkeleton title="Featured for businesses" cols={6} count={6} />}>
          <FeaturedGrid />
        </Suspense>

        <Suspense fallback={<RailSkeleton title="Top picks in Vegetables" />}>
          <CategoryRail
            categorySlug="vegetables"
            title="Fresh today — Vegetables"
            eyebrow="Top picks"
          />
        </Suspense>
        <Suspense fallback={<RailSkeleton title="Fruits in season" />}>
          <CategoryRail
            categorySlug="fruits"
            title="Fruits in season"
            eyebrow="Hand-picked"
          />
        </Suspense>
        <Suspense fallback={<RailSkeleton title="Dairy essentials" />}>
          <CategoryRail
            categorySlug="dairy"
            title="Dairy essentials"
            eyebrow="Cold-chain"
          />
        </Suspense>
        <Suspense fallback={<RailSkeleton title="Bakery favourites" />}>
          <CategoryRail
            categorySlug="cakes-bakery"
            title="Bakery favourites for restaurants"
            eyebrow="Made fresh"
          />
        </Suspense>
        <Suspense fallback={<RailSkeleton title="Electronics for offices" />}>
          <CategoryRail
            categorySlug="electronics"
            title="Electronics for offices"
            eyebrow="Brand verified"
          />
        </Suspense>

        <RecentlyViewedRail />

        <Suspense fallback={<GridSkeleton title="Recommended" cols={6} count={6} />}>
          <YouMightLike />
        </Suspense>
      </main>

      <TrustStrip />
      <Footer />
    </>
  );
}
