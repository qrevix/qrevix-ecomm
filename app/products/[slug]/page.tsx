import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/lib/models/Product';
import { nameToSlug, type EcommProduct } from '@/lib/types';
import { ProductPageClient } from './product-page-client';

async function getProduct(slug: string): Promise<EcommProduct | null> {
  try {
    await connectToDatabase();
    const products = await Product.find({}).lean();
    const matched = (products as any[]).find((p) => nameToSlug(p.name) === slug);
    if (!matched) return null;

    const specsObj: Record<string, string> = {};
    if (matched.specs instanceof Map) {
      matched.specs.forEach((v: string, k: string) => { specsObj[k] = v; });
    } else if (matched.specs && typeof matched.specs === 'object') {
      Object.assign(specsObj, matched.specs);
    }

    return {
      id: matched._id.toString(),
      name: matched.name,
      slug: nameToSlug(matched.name),
      description: matched.description || '',
      price: matched.price,
      compareAtPrice: matched.compareAtPrice,
      categoryId: matched.categoryId || '',
      categoryName: matched.categoryName || '',
      images: matched.images || [],
      stock: matched.stock || 0,
      sku: matched.sku || matched._id.toString(),
      featured: matched.featured || false,
      newArrival: matched.newArrival || false,
      bestseller: matched.bestseller || false,
      variants: matched.variants || {},
      specs: specsObj,
      rating: 0,
      reviewCount: 0,
    };
  } catch {
    return null;
  }
}

async function getRelatedProducts(categoryId: string, excludeId: string): Promise<EcommProduct[]> {
  try {
    await connectToDatabase();
    const products = await Product.find({ categoryId, _id: { $ne: excludeId } })
      .limit(4)
      .lean();
    return (products as any[]).map((p) => ({
      id: p._id.toString(),
      name: p.name,
      slug: nameToSlug(p.name),
      description: p.description || '',
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      categoryId: p.categoryId || '',
      categoryName: p.categoryName || '',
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

export const dynamic = 'force-dynamic';

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProduct(params.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.categoryId, product.id);

  return (
    <ProductPageClient product={product} relatedProducts={relatedProducts} />
  );
}
