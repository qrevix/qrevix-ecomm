import Link from "next/link";
import { Instagram, Facebook, Twitter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Hudi</h3>
            <p className="text-sm text-gray-600">
              Premium handcrafted bags for the modern lifestyle. Quality
              materials, timeless design.
            </p>
            <div className="flex gap-4">
              <Link
                href="#"
                className="text-gray-600 transition-colors hover:text-gray-900"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 transition-colors hover:text-gray-900"
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-gray-600 transition-colors hover:text-gray-900"
              >
                <Twitter className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/products"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=leather-bags"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Leather Bags
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=crossbody"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Crossbody
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=totes"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Totes
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=backpacks"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Backpacks
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="#"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Returns
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Size Guide
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-gray-600 transition-colors hover:text-gray-900"
                >
                  Care Instructions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Newsletter</h4>
            <p className="mb-4 text-sm text-gray-600">
              Subscribe to get special offers, free giveaways, and updates.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="flex-1"
              />
              <Button>Join</Button>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t pt-8 text-center text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} Hudi. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
