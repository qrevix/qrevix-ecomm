import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';

export type ShopCategory = {
  id: string;
  name: string;
  slug: string;
  /** The picture uploaded for the category, or empty. */
  imageUrl: string;
  /** Products listed in it, sold out or not. */
  count: number;
  /** Products in it that can be bought now. */
  inStock: number;
};

/** Categories that have something in them, by name, with how many products each has. */
export async function fetchShopCategories(): Promise<ShopCategory[]> {
  try {
    await connectToDatabase();
    const [cats, products] = await Promise.all([
      Category.find({ deletedAt: null }).sort({ name: 1 }).lean(),
      Product.find({ deletedAt: null }).select('categoryId stock').lean(),
    ]);
    const counts = new Map<string, { count: number; inStock: number }>();
    for (const p of products as any[]) {
      const id = String(p.categoryId);
      const n = counts.get(id) ?? { count: 0, inStock: 0 };
      n.count += 1;
      if (Number(p.stock) > 0) n.inStock += 1;
      counts.set(id, n);
    }
    return (cats as any[])
      .map((c) => ({
        id: c._id.toString(),
        name: c.name as string,
        slug: c.slug as string,
        imageUrl: (c.imageUrl as string) || '',
        ...(counts.get(c._id.toString()) ?? { count: 0, inStock: 0 }),
      }))
      .filter((c) => c.count > 0);
  } catch {
    return [];
  }
}
