'use client';

import { useState, useMemo, Suspense, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageBand, PageBody } from '@/components/storefront/playful/playful-shell';
import { Jhola } from '@/components/storefront/playful/mascots';
import { PfButton, PfLinkButton } from '@/components/storefront/playful/ui';
import { ShopProductCard } from '@/components/storefront/playful/shop-product-card';
import { ShopGridSkeleton } from '@/components/storefront/playful/shop-skeleton';
import type { FilterState } from '@/components/filter-sidebar';
import type { EcommProduct, EcommCategory } from '@/lib/types';

type SortOption = 'newest' | 'price-low' | 'price-high';
type CategoryWithImage = EcommCategory & { imageUrl?: string };

/** Tab colours, handed out to categories in order (same as the home page). */



function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const featuredParam = searchParams.get('featured');
  const newArrivalParam = searchParams.get('newArrival');
  const queryText = searchParams.get('q')?.trim() ?? '';

  const [products, setProducts] = useState<EcommProduct[]>([]);
  const [categories, setCategories] = useState<CategoryWithImage[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<FilterState>({
    categories: categoryParam ? [categoryParam] : [],
    priceRange: [0, 0],
    colors: [],
    inStock: false,
  });
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchText, setSearchText] = useState(queryText);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ])
      .then(([prods, cats]) => {
        if (Array.isArray(prods)) setProducts(prods);
        if (Array.isArray(cats)) setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (categoryParam) {
      setFilters((f) => ({ ...f, categories: [categoryParam] }));
    } else {
      setFilters((f) => ({ ...f, categories: [] }));
    }
  }, [categoryParam]);

  useEffect(() => {
    setSearchText(queryText);
  }, [queryText]);

  const priceBounds = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map((p) => p.price);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [products]);

  useEffect(() => {
    if (priceBounds.max > 0) {
      setFilters((f) => ({ ...f, priceRange: [priceBounds.min, priceBounds.max] }));
    }
  }, [priceBounds.min, priceBounds.max]);

  const hasPriceFilter =
    priceBounds.max > 0 &&
    (filters.priceRange[0] > priceBounds.min || filters.priceRange[1] < priceBounds.max);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    const hasCategoryFilter = filters.categories.length > 0;
    const hasStockFilter = filters.inStock;
    const hasUserDrivenFilters = hasCategoryFilter || hasPriceFilter || hasStockFilter;

    if (filters.categories.length > 0) {
      const categoryIds = filters.categories
        .map((slug) => categories.find((c) => c.slug === slug)?.id)
        .filter(Boolean);
      filtered = filtered.filter((p) => categoryIds.includes(p.categoryId));
    }

    if (featuredParam === 'true' && !hasUserDrivenFilters) {
      filtered = filtered.filter((p) => p.featured);
    }
    if (newArrivalParam === 'true' && !hasUserDrivenFilters) {
      filtered = filtered.filter((p) => p.newArrival);
    }
    if (queryText) {
      const q = queryText.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.brand?.toLowerCase().includes(q) ?? false)
      );
    }

    if (priceBounds.max > 0) {
      filtered = filtered.filter(
        (p) => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
      );
    }

    if (filters.inStock) {
      filtered = filtered.filter((p) => p.stock > 0);
    }

    switch (sortBy) {
      case 'newest':
        filtered.sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
    }

    return filtered;
  }, [
    products,
    categories,
    filters,
    sortBy,
    hasPriceFilter,
    priceBounds.max,
    featuredParam,
    newArrivalParam,
    queryText,
  ]);

  const activeCategory = categoryParam ? categories.find((c) => c.slug === categoryParam) : null;

  const pageTitle = queryText
    ? `Results for "${queryText}"`
    : activeCategory
    ? activeCategory.name
    : featuredParam === 'true'
    ? "Today's deals"
    : newArrivalParam === 'true'
    ? 'New in the shop'
    : 'Everything we sell.';

  /** Address for a category. Keeps the search words, drops everything else. */
  function tabHref(slug?: string) {
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (queryText) params.set('q', queryText);
    const qs = params.toString();
    return qs ? `/products?${qs}` : '/products';
  }

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (categoryParam) params.set('category', categoryParam);
    const q = searchText.trim();
    if (q) params.set('q', q);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : '/products');
  }

  function clearAll() {
    setFilters({
      categories: [],
      priceRange: [priceBounds.min, priceBounds.max],
      colors: [],
      inStock: false,
    });
    setSearchText('');
    if (categoryParam || queryText || featuredParam || newArrivalParam) router.push('/products');
  }

  function setPrice(index: 0 | 1, raw: string) {
    const typed = Number(raw);
    const fallback = index === 0 ? priceBounds.min : priceBounds.max;
    const n = raw === '' || Number.isNaN(typed) || typed < 0 ? fallback : typed;
    setFilters((f) => {
      const next: [number, number] = [f.priceRange[0], f.priceRange[1]];
      next[index] = n;
      return { ...f, priceRange: next };
    });
  }

  const moreCount = (hasPriceFilter ? 1 : 0) + (filters.inStock ? 1 : 0);

  return (
    <>
      <PageBand
        bg="#8FCBEF"
        kicker="Shop"
        title={pageTitle}
        sub={
          loading
            ? 'Pick what you need. Buy more and the price drops.'
            : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'item' : 'items'} to pick from. Buy more and the price drops.`
        }
        art={<Jhola width={190} move="dance" />}
      />
      <PageBody>
        <div className="mb-5 flex flex-wrap items-end gap-x-5 gap-y-4">
          {categories.length > 0 && (
            <label className="pf-label flex-[1_1_220px] sm:max-w-[300px]">
              What are you looking for?
              <select
                className="pf-in"
                value={categoryParam && categories.some((c) => c.slug === categoryParam) ? categoryParam : ''}
                onChange={(e) => router.push(tabHref(e.target.value || undefined))}
              >
                <option value="">Everything</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <form role="search" onSubmit={submitSearch} className="flex min-w-0 flex-[1_1_320px] items-end gap-2.5">
            <label className="pf-label flex-1">
              Search the shop
              <input
                type="search"
                name="q"
                className="pf-in"
                placeholder="Type a name"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                enterKeyHint="search"
              />
            </label>
            <PfButton type="submit" size="sm" className="!min-h-[56px] flex-none">
              Find
            </PfButton>
          </form>

          <label className="pf-label flex-[1_1_200px] sm:max-w-[260px]">
            Show first
            <select
              className="pf-in"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="newest">Newest</option>
              <option value="price-low">Lowest price</option>
              <option value="price-high">Highest price</option>
            </select>
          </label>

          <button
            type="button"
            className="pf-tab flex-none !min-h-[56px] !px-5 !text-[18px]"
            aria-expanded={moreOpen}
            aria-controls="shop-more-filters"
            onClick={() => setMoreOpen((o) => !o)}
          >
            More filters{moreCount > 0 ? ` (${moreCount})` : ''}
          </button>
        </div>

        <div
          id="shop-more-filters"
          hidden={!moreOpen}
          className="pf-card mb-5 p-5 !shadow-[5px_5px_0_#14110F]"
        >
          <div className="flex flex-wrap items-end gap-x-5 gap-y-4">
            <label className="pf-label flex-[1_1_140px] sm:max-w-[200px]">
              Price from (₹)
              <input
                type="number"
                inputMode="numeric"
                className="pf-in"
                min={priceBounds.min}
                max={priceBounds.max}
                value={filters.priceRange[0]}
                onChange={(e) => setPrice(0, e.target.value)}
              />
            </label>
            <label className="pf-label flex-[1_1_140px] sm:max-w-[200px]">
              Price up to (₹)
              <input
                type="number"
                inputMode="numeric"
                className="pf-in"
                min={priceBounds.min}
                max={priceBounds.max}
                value={filters.priceRange[1]}
                onChange={(e) => setPrice(1, e.target.value)}
              />
            </label>
            <label className="flex min-h-[56px] cursor-pointer items-center gap-3 text-[18px] font-bold">
              <input
                type="checkbox"
                className="h-7 w-7 flex-none accent-[#14110F]"
                checked={filters.inStock}
                onChange={(e) => setFilters((f) => ({ ...f, inStock: e.target.checked }))}
              />
              Only show what is in stock
            </label>
          </div>
        </div>

        <p className="mb-9 text-[18px] font-semibold leading-7">
          <b className="font-bold">Buy more, pay less.</b> The lower price shows in your bag by itself.
        </p>

        {loading ? (
          <>
            <p role="status" className="sr-only">
              Loading the shop
            </p>
            <ShopGridSkeleton />
          </>
        ) : filteredProducts.length === 0 ? (
          <div className="pf-card mx-auto flex max-w-[640px] flex-col items-center gap-4 p-8 text-center">
            <h2 className="pf-h text-[28px] md:text-[32px]">Nothing found</h2>
            <p className="m-0 text-[19px] font-semibold leading-7">
              {queryText
                ? `We could not find "${queryText}". Try another word, or see everything.`
                : 'Nothing matches these filters. Try a wider choice.'}
            </p>
            <PfButton onClick={clearAll}>See everything</PfButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, i) => (
              <ShopProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}

        <div className="pf-card mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 p-6 md:px-9 md:py-8" style={{ background: '#FFD25E' }}>
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="pf-h text-[30px] md:text-[40px]">Need a lot?</h2>
            <p className="m-0 text-[19px] font-semibold leading-7 md:text-[20px]">
              For your shop, an event or your whole community. Tell us how much and we will give you a lower price.
            </p>
          </div>
          <PfLinkButton href="/quotes/new" arrow className="max-sm:w-full">
            Ask for a bulk price
          </PfLinkButton>
        </div>
      </PageBody>
    </>
  );
}

function ShopFallback() {
  return (
    <>
      <PageBand
        bg="#8FCBEF"
        kicker="Shop"
        title="Everything we sell."
        sub="Pick what you need. Buy more and the price drops."
        art={<Jhola width={190} move="dance" />}
      />
      <PageBody>
        <ShopGridSkeleton />
      </PageBody>
    </>
  );
}

export function ProductsListClient() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ProductsContent />
    </Suspense>
  );
}
