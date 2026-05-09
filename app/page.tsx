import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Sprout,
  Apple,
  Carrot,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
    let docs = await Product.find({ featured: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    if (docs.length === 0) {
      docs = await Product.find({}).sort({ createdAt: -1 }).limit(8).lean();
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
      unit: p.unit || 'piece',
      moq: p.moq || 1,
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
        "https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=800",
    }));
  } catch {
    return [];
  }
}

const FAQS = [
  {
    q: "How fresh is the produce?",
    a: "Everything is harvested within 24 hours of delivery, stored in temperature-controlled facilities, and moved in refrigerated vehicles. Every order ships with a freshness timestamp.",
  },
  {
    q: "Where do you currently deliver?",
    a: "We deliver across Hyderabad, Bangalore, and Chennai — with more cities rolling out each quarter. Enter your pincode at checkout to confirm.",
  },
  {
    q: "What if something arrives damaged?",
    a: "If anything looks off, send us a photo within 24 hours of delivery and we'll refund or replace it — no questions asked.",
  },
  {
    q: "Can I schedule recurring deliveries?",
    a: "Yes. Turn any cart into a weekly or fortnightly subscription from your account page — skip, pause, or cancel any time.",
  },
];

export default async function Home() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.08),transparent_60%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center">
            <p className="eyebrow">
              <Leaf className="h-3.5 w-3.5" /> Farm fresh daily
            </p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[5.25rem]">
              Fresh produce,
              <br />
              <span className="text-primary">delivered daily.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Source fruits and vegetables straight from verified farms —
              harvested today, delivered tomorrow. Transparent pricing, zero
              middlemen, guaranteed freshness.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="h-12 rounded-xl px-6 text-base font-semibold"
                asChild
              >
                <Link href="/products">
                  Start Shopping
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-primary/30 bg-white px-6 text-base font-semibold text-primary hover:bg-primary/5 hover:text-primary"
                asChild
              >
                <Link href="#categories">Browse Categories</Link>
              </Button>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border/60 pt-8">
              <Stat number="+500" label="Happy customers" />
              <Stat number="+2,000" label="Varieties in stock" />
              <Stat number="98%" label="Freshness guarantee" />
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-8 rounded-[3rem] bg-primary/10 blur-2xl" />
            <div className="relative flex h-[460px] w-full max-w-md items-center justify-center rounded-[2.5rem] bg-secondary shadow-xl shadow-primary/10">
              <Image
                src="https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Fresh produce basket"
                fill
                className="rounded-[2.5rem] object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 500px"
              />
            </div>
            <div className="absolute -left-4 top-12 hidden rounded-2xl border border-border/60 bg-white p-4 shadow-lg lg:flex lg:items-center lg:gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Harvested</p>
                <p className="text-sm font-semibold">Under 24 hours ago</p>
              </div>
            </div>
            <div className="absolute -right-4 bottom-16 hidden rounded-2xl border border-border/60 bg-white p-4 shadow-lg lg:flex lg:items-center lg:gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Quality</p>
                <p className="text-sm font-semibold">Grade A verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-primary px-8 py-14 text-primary-foreground shadow-xl shadow-primary/20 sm:px-12">
          <div className="mb-10 max-w-xl">
            <p className="eyebrow text-white/80">Why Qrevix Fresh</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Better produce. Fairer prices. Less hassle.
            </h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            <Feature
              icon={<Truck className="h-6 w-6" />}
              title="Direct from farm"
              body="Cut the middlemen. Every order is sourced from one of our 2,000+ verified growers."
            />
            <Feature
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Freshness, guaranteed"
              body="Every batch is quality-graded and photo-verified before it leaves the farm."
            />
            <Feature
              icon={<Sprout className="h-6 w-6" />}
              title="Seasonal &amp; local"
              body="Discover what's in season each week. Better flavour, smaller carbon footprint."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="eyebrow justify-center">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Fresh produce in 3 simple steps
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              n: "01",
              title: "Browse & pick",
              body: "Shop seasonal fruits, vegetables, and herbs — priced by the kg, bunch, or piece.",
            },
            {
              n: "02",
              title: "Place your order",
              body: "Secure checkout with Razorpay. Pick a delivery slot that suits you.",
            },
            {
              n: "03",
              title: "Delivered fresh",
              body: "Your produce is harvested, packed, and at your door within 24 hours.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-border/60 bg-card p-8"
            >
              <div className="font-display text-5xl font-bold text-primary/20">
                {s.n}
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">
                {s.title}
              </h3>
              <p className="mt-2 text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
        >
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Our categories</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Everything fresh, in one place
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View all produce →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.slice(0, 8).map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="relative aspect-square">
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featuredProducts.length > 0 && (
        <section className="bg-secondary/40 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">This week&apos;s picks</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Featured produce
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Hand-picked by our team. Limited quantities, while they last.
                </p>
              </div>
              <Button variant="outline" className="rounded-xl" asChild>
                <Link href="/products">
                  Shop all
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dark CTA */}
      <section className="bg-green-950 py-20 text-green-50">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow text-green-300 justify-center">
            Quality you can taste
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Grown with care.
            <br className="hidden sm:inline" /> Delivered with speed.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-green-200/80">
            From the soil to your kitchen in under 24 hours. That&apos;s our
            promise — and why hundreds of households now rely on Qrevix Fresh
            every week.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="h-12 rounded-xl bg-primary px-6 text-base font-semibold hover:bg-primary/90"
              asChild
            >
              <Link href="/products">
                Start Shopping
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-green-400/40 bg-transparent px-6 text-base font-semibold text-green-100 hover:bg-green-900/40 hover:text-white"
              asChild
            >
              <Link href="/sign-up">Create an account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="eyebrow justify-center">FAQ</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>
        <Accordion type="single" collapsible className="rounded-2xl border border-border/60 bg-card px-6">
          {FAQS.map((item, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className={i === FAQS.length - 1 ? "border-b-0" : ""}
            >
              <AccordionTrigger className="text-left font-display text-base font-semibold">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <Footer />
    </div>
  );
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl font-bold text-foreground">
        {number}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-white/80">{body}</p>
    </div>
  );
}
