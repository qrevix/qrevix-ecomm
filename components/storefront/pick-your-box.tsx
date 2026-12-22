import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';
import { serializeProduct } from '@/lib/serialize';
import { PickYourBoxClient, type PickCategory, type PickProduct } from './pick-your-box-client';

/** Most products the section will load. The list itself shows a few per tab. */
const MAX_PRODUCTS = 60;
/** Most category tabs the section shows. With more, it picks these at random. */
const MAX_TABS = 4;

function pickRandom<T>(items: T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

async function fetchPickData(): Promise<{ categories: PickCategory[]; products: PickProduct[]; moreCategories: boolean }> {
  try {
    await connectToDatabase();
    const [cats, docs] = await Promise.all([
      Category.find({ deletedAt: null }).sort({ name: 1 }).lean(),
      Product.find({ deletedAt: null }).sort({ createdAt: -1 }).limit(MAX_PRODUCTS).lean(),
    ]);

    const products: PickProduct[] = (docs as any[]).map((d) => {
      const p = serializeProduct(d);
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        unit: p.unit,
        moq: p.moq,
        image: p.images[0] || '',
        categoryId: p.categoryId,
      };
    });

    // Only show a tab for a category that has something in it.
    const used = new Set(products.map((p) => p.categoryId));
    const withProducts: PickCategory[] = (cats as any[])
      .map((c) => ({ id: c._id.toString(), name: c.name as string, slug: c.slug as string }))
      .filter((c) => used.has(c.id));

    // With many categories, show a few at random. The page is rebuilt every
    // minute, so the choice changes through the day.
    const moreCategories = withProducts.length > MAX_TABS;
    const categories = moreCategories ? pickRandom(withProducts, MAX_TABS) : withProducts;

    return { categories, products, moreCategories };
  } catch {
    return { categories: [], products: [], moreCategories: false };
  }
}

/**
 * "Pick your box" home section. Tabs are the store's categories and the
 * rows are the products in the chosen category, both read from the database.
 */
export async function PickYourBox() {
  const { categories, products, moreCategories } = await fetchPickData();
  if (products.length === 0) return null;
  return <PickYourBoxClient categories={categories} products={products} moreCategories={moreCategories} />;
}
