'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { EcommCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { LayoutGrid } from 'lucide-react';

export interface FilterState {
  categories: string[];
  priceRange: [number, number];
  colors: string[];
  inStock: boolean;
}

interface FilterSidebarProps {
  onFilterChange: (filters: FilterState) => void;
  categories?: EcommCategory[];
  priceMin: number;
  priceMax: number;
  selectedCategories?: string[];
  value?: FilterState;
  autoApply?: boolean;
  onApply?: () => void;
  variant?: 'default' | 'store';
}

export function FilterSidebar({
  onFilterChange,
  categories = [],
  priceMin,
  priceMax,
  selectedCategories = [],
  value,
  autoApply = true,
  onApply,
  variant = 'default',
}: FilterSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');
  const isProductsPage = pathname === '/products';

  const [filters, setFilters] = useState<FilterState>({
    categories: selectedCategories,
    priceRange: [priceMin, priceMax],
    colors: [],
    inStock: false,
  });

  useEffect(() => {
    if (value) setFilters(value);
  }, [value]);

  useEffect(() => {
    setFilters((f) => ({ ...f, priceRange: [priceMin, priceMax] }));
  }, [priceMin, priceMax]);

  useEffect(() => {
    setFilters((f) => ({ ...f, categories: selectedCategories }));
  }, [selectedCategories]);

  const handleCategoryChange = (categorySlug: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, categorySlug]
      : filters.categories.filter((id) => id !== categorySlug);
    const newFilters = { ...filters, categories: newCategories };
    setFilters(newFilters);
    if (autoApply) onFilterChange(newFilters);
  };

  const handlePriceChange = (val: number[]) => {
    const newFilters = {
      ...filters,
      priceRange: [val[0], val[1]] as [number, number],
    };
    setFilters(newFilters);
    if (autoApply) onFilterChange(newFilters);
  };

  const handleStockChange = (checked: boolean) => {
    const newFilters = { ...filters, inStock: checked };
    setFilters(newFilters);
    if (autoApply) onFilterChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      categories: [],
      priceRange: [priceMin, priceMax],
      colors: [],
      inStock: false,
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const handleApply = () => {
    onFilterChange(filters);
    onApply?.();
  };

  if (variant === 'store') {
    return (
      <div className="flex flex-col gap-6 rounded-q-lg bg-surface-1 p-5">
        <h2 className="font-display text-[17px] font-semibold leading-[22px]">Filters</h2>
        <nav aria-label="Category" className="space-y-1">
          <p className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Category</p>
          <Link
            href="/products"
            className={cn(
              'flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:shadow-q-focus',
              isProductsPage && !activeCategory
                ? 'bg-white font-semibold text-foreground shadow-q-sm'
                : 'font-medium text-foreground hover:bg-white/70'
            )}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-50">
              <LayoutGrid className="h-4 w-4 text-ink-900" aria-hidden />
            </span>
            <span className="line-clamp-2 leading-tight">All</span>
          </Link>
          {categories.map((category) => {
            const isActive = isProductsPage && activeCategory === category.slug;
            const imageUrl = (category as EcommCategory & { imageUrl?: string }).imageUrl;
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:shadow-q-focus',
                  isActive
                    ? 'bg-white font-semibold text-foreground shadow-q-sm'
                    : 'font-medium text-foreground hover:bg-white/70'
                )}
              >
                <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-tint-sky">
                  {imageUrl ? (
                    <Image src={imageUrl} alt="" fill className="object-cover" sizes="32px" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-bold text-ink-900">
                      {category.name[0]}
                    </span>
                  )}
                </span>
                <span className="line-clamp-2 leading-tight">{category.name}</span>
              </Link>
            );
          })}
        </nav>

        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Price per unit</p>
          <Slider
            min={priceMin}
            max={priceMax > priceMin ? priceMax : priceMin + 1}
            step={10}
            value={filters.priceRange}
            onValueChange={handlePriceChange}
            className="w-full [&_[role=slider]]:border-ink-900 [&_[role=slider]]:bg-white"
          />
          <div className="mt-2 flex justify-between text-[13px] font-medium text-foreground tabular-nums">
            <span>₹{filters.priceRange[0].toLocaleString('en-IN')}</span>
            <span>₹{filters.priceRange[1].toLocaleString('en-IN')}</span>
          </div>
          <div className="mt-5 flex min-h-8 items-center gap-2.5">
            <Checkbox
              id="filter-in-stock"
              checked={filters.inStock}
              onCheckedChange={(c) => handleStockChange(c as boolean)}
              className="h-[18px] w-[18px] rounded-[6px] border-ink-900 data-[state=checked]:bg-ink-900 data-[state=checked]:text-bone"
            />
            <Label htmlFor="filter-in-stock" className="cursor-pointer text-sm font-normal">
              In stock only
            </Label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border/70 bg-white p-5 lg:max-h-[calc(100vh-10rem)] lg:overflow-hidden lg:rounded-2xl lg:shadow-[0_14px_30px_-26px_rgba(15,23,42,0.5)]">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold lg:text-lg">Filters</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 rounded-lg text-primary hover:bg-primary/10 hover:text-primary lg:text-xs"
        >
          Reset
        </Button>
      </div>

      <Accordion
        type="multiple"
        defaultValue={['category', 'price', 'availability']}
        className="w-full lg:overflow-y-auto lg:scrollbar-none"
      >
        {categories.length > 0 && (
          <AccordionItem value="category">
            <AccordionTrigger className="text-sm font-semibold lg:text-[13px]">Category</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2.5 lg:max-h-72 lg:overflow-y-auto lg:pr-1 lg:scrollbar-none">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center space-x-2 rounded-md px-1 py-0.5 hover:bg-secondary/70">
                    <Checkbox
                      id={category.slug}
                      checked={filters.categories.includes(category.slug)}
                      onCheckedChange={(checked) =>
                        handleCategoryChange(category.slug, checked as boolean)
                      }
                    />
                    <Label htmlFor={category.slug} className="cursor-pointer text-sm font-normal lg:text-[13px]">
                      {category.name}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-semibold lg:text-[13px]">Price range</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                min={priceMin}
                max={priceMax > priceMin ? priceMax : priceMin + 1}
                step={10}
                value={filters.priceRange}
                onValueChange={handlePriceChange}
                className="w-full"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground lg:text-[13px]">
                <span>₹{filters.priceRange[0]}</span>
                <span>₹{filters.priceRange[1]}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="availability" className="border-b-0">
          <AccordionTrigger className="text-sm font-semibold lg:text-[13px]">Availability</AccordionTrigger>
          <AccordionContent>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="in-stock"
                checked={filters.inStock}
                onCheckedChange={handleStockChange}
              />
              <Label htmlFor="in-stock" className="cursor-pointer text-sm font-normal lg:text-[13px]">
                In stock only
              </Label>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {!autoApply && (
        <div className="sticky bottom-0 -mx-5 mt-3 border-t border-border/60 bg-card px-5 pb-2 pt-3">
          <Button
            onClick={handleApply}
            className="h-11 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Apply Filters
          </Button>
        </div>
      )}
    </div>
  );
}
