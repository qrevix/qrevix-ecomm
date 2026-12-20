'use client';

import { useState, useMemo, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/storefront/product-card';
import { CardSkeleton } from '@/components/storefront/skeletons';
import { FilterSidebar, FilterState } from '@/components/filter-sidebar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { SlidersHorizontal, Tag } from 'lucide-react';
import type { EcommProduct, EcommCategory } from '@/lib/types';

type SortOption = 'newest' | 'price-low' | 'price-high';
type CategoryWithImage = EcommCategory & { imageUrl?: string };

function ProductsContent() {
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    const hasCategoryFilter = filters.categories.length > 0;
    const hasPriceFilter =
      priceBounds.max > 0 &&
      (filters.priceRange[0] > priceBounds.min ||
        filters.priceRange[1] < priceBounds.max);
    const hasStockFilter = filters.inStock;
    const hasUserDrivenFilters =
      hasCategoryFilter || hasPriceFilter || hasStockFilter;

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
        (p) =>
          p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
      );
    }

    if (filters.inStock) {
      filtered = filtered.filter((p) => p.stock > 0);
    }

    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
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
    priceBounds.max,
    featuredParam,
    newArrivalParam,
    queryText,
  ]);

  const activeCategory = categoryParam
    ? categories.find((c) => c.slug === categoryParam)
    : null;

  const pageTitle = queryText
    ? `Results for "${queryText}"`
    : activeCategory
    ? activeCategory.name
    : featuredParam === 'true'
    ? "Today's deals"
    : newArrivalParam === 'true'
    ? 'New arrivals'
    : 'All products';

  return (
    <div className="relative z-0 min-h-screen bg-background">
      <div className="mx-auto max-w-[1280px] px-4 py-4 md:px-6 md:py-6">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
          <Link href="/" className="hover:text-foreground hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="hover:text-foreground hover:underline">
            Products
          </Link>
          {activeCategory && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{activeCategory.name}</span>
            </>
          )}
        </nav>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground lg:text-[32px] lg:leading-[38px]">
              {pageTitle}
            </h1>
            {!loading && (
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} · same-day delivery in Hyderabad
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-11 shrink-0 rounded-full border-input bg-white px-4 text-foreground md:hidden"
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full sm:max-w-md">
                <div className="py-6">
                  <FilterSidebar
                    categories={categories}
                    onFilterChange={setFilters}
                    priceMin={priceBounds.min}
                    priceMax={priceBounds.max}
                    value={filters}
                    selectedCategories={filters.categories}
                    autoApply={false}
                    variant="store"
                    onApply={() => setMobileFiltersOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger aria-label="Sort products" className="h-11 w-[150px] rounded-full border-input bg-white px-4 text-[13px] font-medium lg:w-[180px] lg:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden md:block">
            <div className="sticky top-[150px]">
              <FilterSidebar
                categories={categories}
                onFilterChange={setFilters}
                priceMin={priceBounds.min}
                priceMax={priceBounds.max}
                value={filters}
                selectedCategories={filters.categories}
                variant="store"
              />
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex items-center gap-3 rounded-[14px] bg-turmeric-100 px-4 py-3 text-sm leading-5 text-turmeric-800">
              <Tag className="h-5 w-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>
                <b className="font-semibold">Bulk pricing is automatic.</b> Order more and the lower price shows in your cart.
              </span>
            </div>
            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {[...Array(12)].map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <h3 className="mb-2 font-display text-xl font-bold tracking-[-0.01em]">
                  Nothing matches those filters
                </h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Try widening your selection.
                </p>
                <Button
                  className="h-11 rounded-full px-6"
                  onClick={() =>
                    setFilters({
                      categories: [],
                      priceRange: [priceBounds.min, priceBounds.max],
                      colors: [],
                      inStock: false,
                    })
                  }
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductsListClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6">
          <div className="product-grid">
            {[...Array(12)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
