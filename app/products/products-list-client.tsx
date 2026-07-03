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
import { SlidersHorizontal } from 'lucide-react';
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
    <div className="relative z-0 min-h-screen bg-white">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 lg:px-8 lg:py-4">
        <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-muted-foreground lg:mb-4 lg:text-sm">
          <Link href="/" className="font-medium hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="font-medium hover:text-primary">
            Products
          </Link>
          {activeCategory && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-primary">{activeCategory.name}</span>
            </>
          )}
        </nav>

        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground lg:text-2xl">
            {pageTitle}
          </h1>

          <div className="flex items-center gap-2">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 rounded-lg border-primary/30 text-primary md:hidden"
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
                    variant="zepto"
                    onApply={() => setMobileFiltersOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger className="h-8 w-[130px] rounded-lg border-border/50 text-xs lg:h-9 lg:w-[160px] lg:text-sm">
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

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden md:block">
            <div className="sticky top-36">
              <FilterSidebar
                categories={categories}
                onFilterChange={setFilters}
                priceMin={priceBounds.min}
                priceMax={priceBounds.max}
                value={filters}
                selectedCategories={filters.categories}
                variant="zepto"
              />
            </div>
          </aside>

          <div>
            {loading ? (
              <div className="product-grid">
                {[...Array(12)].map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <h3 className="mb-2 font-display text-xl font-semibold">
                  Nothing matches those filters
                </h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  Try widening your selection.
                </p>
                <Button
                  size="sm"
                  className="bg-primary hover:bg-primary/90"
                  onClick={() =>
                    setFilters({
                      categories: [],
                      priceRange: [priceBounds.min, priceBounds.max],
                      colors: [],
                      inStock: false,
                    })
                  }
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="product-grid">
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
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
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
