import Link from "next/link";
import { Instagram, Facebook, Twitter, Leaf } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="bg-green-950 text-green-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-500/15 text-green-300">
                <Leaf className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">
                Qrevix <span className="text-green-300">Fresh</span>
              </span>
            </div>
            <p className="text-sm text-green-200/80">
              Farm-fresh fruits and vegetables, delivered to your door within
              24 hours of harvest.
            </p>
            <div className="flex gap-4 pt-2">
              <Link
                href="#"
                aria-label="Instagram"
                className="text-green-300/70 transition-colors hover:text-green-200"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                aria-label="Facebook"
                className="text-green-300/70 transition-colors hover:text-green-200"
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                aria-label="Twitter"
                className="text-green-300/70 transition-colors hover:text-green-200"
              >
                <Twitter className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.18em] text-green-300">
              Shop
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="text-green-200/80 transition-colors hover:text-white">
                  All Produce
                </Link>
              </li>
              <li>
                <Link href="/products?category=fruits" className="text-green-200/80 transition-colors hover:text-white">
                  Fruits
                </Link>
              </li>
              <li>
                <Link href="/products?category=vegetables" className="text-green-200/80 transition-colors hover:text-white">
                  Vegetables
                </Link>
              </li>
              <li>
                <Link href="/products?category=leafy-greens" className="text-green-200/80 transition-colors hover:text-white">
                  Leafy Greens
                </Link>
              </li>
              <li>
                <Link href="/products?category=herbs" className="text-green-200/80 transition-colors hover:text-white">
                  Herbs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.18em] text-green-300">
              Company
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-green-200/80 transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#" className="text-green-200/80 transition-colors hover:text-white">
                  Our Growers
                </Link>
              </li>
              <li>
                <Link href="#" className="text-green-200/80 transition-colors hover:text-white">
                  Freshness Promise
                </Link>
              </li>
              <li>
                <Link href="#" className="text-green-200/80 transition-colors hover:text-white">
                  Delivery Areas
                </Link>
              </li>
              <li>
                <Link href="#" className="text-green-200/80 transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.18em] text-green-300">
              Stay in the loop
            </h4>
            <p className="mb-4 text-sm text-green-200/80">
              Seasonal produce guides and early access to weekly deals.
            </p>
            <form className="flex gap-2">
              <Input
                type="email"
                placeholder="you@example.com"
                className="flex-1 border-green-700 bg-green-900/60 text-white placeholder:text-green-300/60 focus-visible:ring-green-400"
              />
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-green-800 pt-8 text-sm text-green-300/70 md:flex-row">
          <p>&copy; {new Date().getFullYear()} Qrevix Fresh. All rights reserved.</p>
          <p className="text-xs">Sourced directly from verified farms.</p>
        </div>
      </div>
    </footer>
  );
}
