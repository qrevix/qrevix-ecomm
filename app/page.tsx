import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star, Shield, Truck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { ProductCard } from "@/components/product-card";
import { Footer } from "@/components/footer";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/lib/models/Product";
import { Category } from "@/lib/models/Category";
import { nameToSlug, type EcommProduct, type EcommCategory } from "@/lib/types";

async function getFeaturedProducts(): Promise<EcommProduct[]> {
  try {
    await connectToDatabase();
    let docs = await Product.find({ featured: true }).sort({ createdAt: -1 }).limit(6).lean();
    if (docs.length === 0) {
      docs = await Product.find({}).sort({ createdAt: -1 }).limit(6).lean();
    }
    return (docs as any[]).map((p) => ({
      id: p._id.toString(),
      name: p.name,
      slug: nameToSlug(p.name),
      description: p.description || "",
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      categoryId: p.categoryId || "",
      categoryName: p.categoryName || "",
      images: p.images || [],
      stock: p.stock || 0,
      sku: p.sku || p._id.toString(),
      featured: p.featured || false,
      newArrival: p.newArrival || false,
      bestseller: p.bestseller || false,
      variants: p.variants || {},
      specs: {},
      rating: 0,
      reviewCount: 0,
    }));
  } catch {
    return [];
  }
}

async function getNewArrivals(): Promise<EcommProduct[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ newArrival: true }).sort({ createdAt: -1 }).limit(3).lean();
    return (docs as any[]).map((p) => ({
      id: p._id.toString(),
      name: p.name,
      slug: nameToSlug(p.name),
      description: p.description || "",
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      categoryId: p.categoryId || "",
      categoryName: p.categoryName || "",
      images: p.images || [],
      stock: p.stock || 0,
      sku: p.sku || p._id.toString(),
      featured: p.featured || false,
      newArrival: p.newArrival || false,
      bestseller: p.bestseller || false,
      variants: p.variants || {},
      specs: {},
      rating: 0,
      reviewCount: 0,
    }));
  } catch {
    return [];
  }
}

async function getBestsellers(): Promise<EcommProduct[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ bestseller: true }).sort({ createdAt: -1 }).limit(3).lean();
    return (docs as any[]).map((p) => ({
      id: p._id.toString(),
      name: p.name,
      slug: nameToSlug(p.name),
      description: p.description || "",
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      categoryId: p.categoryId || "",
      categoryName: p.categoryName || "",
      images: p.images || [],
      stock: p.stock || 0,
      sku: p.sku || p._id.toString(),
      featured: p.featured || false,
      newArrival: p.newArrival || false,
      bestseller: p.bestseller || false,
      variants: p.variants || {},
      specs: {},
      rating: 0,
      reviewCount: 0,
    }));
  } catch {
    return [];
  }
}

async function getCategories(): Promise<EcommCategory[]> {
  try {
    await connectToDatabase();
    const docs = await Category.find({}).sort({ name: 1 }).lean();
    return (docs as any[]).map((c) => ({
      id: c._id.toString(),
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      imageUrl:
        c.imageUrl ||
        "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800",
    }));
  } catch {
    return [];
  }
}

export default async function Home() {
  const [featuredProducts, newArrivals, bestsellers, categories] =
    await Promise.all([
      getFeaturedProducts(),
      getNewArrivals(),
      getBestsellers(),
      getCategories(),
    ]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[600px] lg:h-[700px]">
        <div className="absolute inset-0">
          <Image
            src="https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Hero"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />
        </div>

        <div className="relative mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6 text-white">
            <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Timeless Craftsmanship
            </h1>
            <p className="text-xl text-gray-200 sm:text-2xl">
              Premium leather goods designed for the modern lifestyle.
              Handcrafted quality that lasts.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-white text-black hover:bg-gray-100"
                asChild
              >
                <Link href="/products">
                  Shop Collection
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white bg-transparent text-white hover:bg-white/10"
                asChild
              >
                <Link href="#featured">View Featured</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-4">
              <Truck className="h-8 w-8" />
            </div>
            <h3 className="mb-2 font-semibold">Free Shipping</h3>
            <p className="text-sm text-gray-600">On orders over ₹200</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-4">
              <RefreshCw className="h-8 w-8" />
            </div>
            <h3 className="mb-2 font-semibold">Easy Returns</h3>
            <p className="text-sm text-gray-600">30-day return policy</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-4">
              <Shield className="h-8 w-8" />
            </div>
            <h3 className="mb-2 font-semibold">Quality Guaranteed</h3>
            <p className="text-sm text-gray-600">Lifetime warranty</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-4">
              <Star className="h-8 w-8" />
            </div>
            <h3 className="mb-2 font-semibold">Top Rated</h3>
            <p className="text-sm text-gray-600">4.8 average rating</p>
          </div>
        </div>
      </section>

      {/* Featured */}
      {featuredProducts.length > 0 && (
        <section id="featured" className="bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold tracking-tight">
                Our Collection
              </h2>
              <p className="text-lg text-gray-600">
                Handpicked favorites from our latest collection
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-12 text-center">
              <Button size="lg" variant="outline" asChild>
                <Link href="/products">
                  View All Products
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold tracking-tight">
                New Arrivals
              </h2>
              <p className="text-lg text-gray-600">
                Fresh styles just added to our collection
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold tracking-tight">
                Shop by Category
              </h2>
              <p className="text-lg text-gray-600">
                Explore our curated collections
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group relative overflow-hidden rounded-lg"
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={category.imageUrl}
                      alt={category.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="mb-2 text-2xl font-bold">{category.name}</h3>
                      <p className="text-sm text-gray-200">{category.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold tracking-tight">
                Customer Favorites
              </h2>
              <p className="text-lg text-gray-600">
                Our bestselling products loved by customers
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About */}
      <section className="bg-gray-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <h2 className="text-4xl font-bold tracking-tight">Our Story</h2>
              <p className="text-lg text-gray-300">
                Founded in 2010, Hudi has been dedicated to creating premium
                leather goods that combine traditional craftsmanship with modern
                design. Each piece is carefully handcrafted by skilled artisans
                using the finest materials sourced from around the world.
              </p>
              <p className="text-lg text-gray-300">
                We believe in quality over quantity, sustainability over trends,
                and creating products that last a lifetime. Every bag tells a
                story of dedication, skill, and passion for the craft.
              </p>
              <Button
                size="lg"
                variant="outline"
                className="border-white bg-transparent text-white hover:bg-white hover:text-black"
              >
                Learn More About Us
              </Button>
            </div>
            <div className="relative aspect-square overflow-hidden rounded-lg">
              <Image
                src="https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Craftsmanship"
                fill
                className="object-cover"
                sizes="(max-width: 1200px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-4xl font-bold tracking-tight">
              What Customers Say
            </h2>
            <p className="text-lg text-gray-600">Real reviews from real customers</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                text: '"Absolutely love my Heritage Tote! The quality is exceptional and it\'s perfect for work. Worth every penny."',
                name: "Sarah Johnson",
              },
              {
                text: '"Best backpack I\'ve ever owned. The waxed canvas is durable and the design is timeless. Highly recommend!"',
                name: "Michael Chen",
              },
              {
                text: '"The craftsmanship is incredible. You can tell these bags are made with care and attention to detail."',
                name: "Emma Rodriguez",
              },
            ].map((t) => (
              <div key={t.name} className="rounded-lg border bg-white p-6 shadow-sm">
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mb-4 text-gray-600">{t.text}</p>
                <div className="font-semibold">{t.name}</div>
                <div className="text-sm text-gray-500">Verified Buyer</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-gray-900 py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-4 text-4xl font-bold tracking-tight">
            Join Our Community
          </h2>
          <p className="mb-8 text-lg text-gray-300">
            Subscribe to get exclusive offers, early access to new products, and
            style tips.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 rounded-lg border-0 px-6 py-3 text-gray-900 placeholder:text-gray-500 sm:max-w-md"
            />
            <Button size="lg" className="bg-white text-black hover:bg-gray-100">
              Subscribe
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
