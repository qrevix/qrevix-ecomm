"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import UserButton from "@/components/auth/user-button";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const categories = [
    { name: "Leather Bags", href: "/products?category=leather-bags" },
    { name: "Crossbody", href: "/products?category=crossbody" },
    { name: "Totes", href: "/products?category=totes" },
    { name: "Backpacks", href: "/products?category=backpacks" },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold tracking-tight">Hudi</span>
            </Link>

            <div className="hidden lg:flex lg:items-center lg:gap-6">
              <Link
                href="/products"
                className="text-sm font-medium transition-colors hover:text-gray-600"
              >
                All Products
              </Link>

              <div className="group relative">
                <button className="flex items-center gap-1 text-sm font-medium transition-colors hover:text-gray-600">
                  Collections
                  <ChevronDown className="h-4 w-4" />
                </button>

                <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                  <div className="w-48 rounded-lg border bg-white p-2 shadow-lg">
                    {categories.map((cat) => (
                      <Link
                        key={cat.name}
                        href={cat.href}
                        className="block rounded px-4 py-2 text-sm transition-colors hover:bg-gray-50"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                href="/about"
                className="text-sm font-medium transition-colors hover:text-gray-600"
              >
                About
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="w-64 pl-9"
                />
              </div>
            </div>

            <Button variant="ghost" size="icon" className="hidden md:flex">
              <ShoppingCart className="h-5 w-5" />
            </Button>

            <div className="hidden lg:flex">
              <UserButton />
            </div>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-md">
                <div className="flex flex-col gap-6 py-6">
                  <Link
                    href="/products"
                    className="text-lg font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    All Products
                  </Link>

                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-gray-500">
                      Collections
                    </p>
                    {categories.map((cat) => (
                      <Link
                        key={cat.name}
                        href={cat.href}
                        className="block text-lg"
                        onClick={() => setMobileOpen(false)}
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>

                  <Link
                    href="/about"
                    className="text-lg font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    About
                  </Link>

                  <div className="pt-4">
                    <Input
                      type="search"
                      placeholder="Search products..."
                      className="w-full"
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <UserButton />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
