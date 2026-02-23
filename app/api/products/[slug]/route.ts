import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/lib/models/Product';
import { Review } from '@/lib/models/Review';
import { nameToSlug } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await connectToDatabase();

    const products = await Product.find({}).lean();
    const matched = (products as any[]).find(
      (p) => nameToSlug(p.name) === params.slug
    );

    if (!matched) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const id = matched._id.toString();

    const reviews = await Review.find({ productId: id }).lean();
    const reviewCount = reviews.length;
    const avgRating =
      reviewCount > 0
        ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviewCount
        : 0;

    const specsObj: Record<string, string> = {};
    if (matched.specs instanceof Map) {
      matched.specs.forEach((v: string, k: string) => { specsObj[k] = v; });
    } else if (matched.specs && typeof matched.specs === 'object') {
      Object.assign(specsObj, matched.specs);
    }

    const product = {
      id,
      name: matched.name,
      slug: nameToSlug(matched.name),
      description: matched.description || '',
      price: matched.price,
      compareAtPrice: matched.compareAtPrice,
      categoryId: matched.categoryId || '',
      categoryName: matched.categoryName || '',
      images: matched.images || [],
      stock: matched.stock || 0,
      sku: matched.sku || id,
      featured: matched.featured || false,
      newArrival: matched.newArrival || false,
      bestseller: matched.bestseller || false,
      variants: matched.variants || {},
      specs: specsObj,
      rating: Math.round(avgRating * 10) / 10,
      reviewCount,
    };

    return NextResponse.json(product);
  } catch (err) {
    console.error('GET /api/products/[slug] error:', err);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}
