import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/lib/models/Product';
import { Review } from '@/lib/models/Review';
import { nameToSlug } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const featured = searchParams.get('featured');
    const newArrival = searchParams.get('newArrival');
    const bestseller = searchParams.get('bestseller');
    const categoryId = searchParams.get('categoryId');

    const query: Record<string, unknown> = {};
    if (featured === 'true') query.featured = true;
    if (newArrival === 'true') query.newArrival = true;
    if (bestseller === 'true') query.bestseller = true;
    if (categoryId) query.categoryId = categoryId;

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();

    // Aggregate review counts per product
    const productIds = products.map((p: any) => p._id.toString());
    const reviewAggs = await Review.aggregate([
      { $match: { productId: { $in: productIds } } },
      {
        $group: {
          _id: '$productId',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);
    const reviewMap: Record<string, { avg: number; count: number }> = {};
    for (const agg of reviewAggs) {
      reviewMap[agg._id] = { avg: agg.avgRating, count: agg.count };
    }

    const result = products.map((p: any) => {
      const id = p._id.toString();
      const rev = reviewMap[id] || { avg: 0, count: 0 };
      const specsObj: Record<string, string> = {};
      if (p.specs instanceof Map) {
        p.specs.forEach((v: string, k: string) => { specsObj[k] = v; });
      } else if (p.specs && typeof p.specs === 'object') {
        Object.assign(specsObj, p.specs);
      }
      return {
        id,
        name: p.name,
        slug: nameToSlug(p.name),
        description: p.description || '',
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        categoryId: p.categoryId || '',
        categoryName: p.categoryName || '',
        images: p.images || [],
        stock: p.stock || 0,
        unit: p.unit || 'piece',
        moq: p.moq || 1,
        sku: p.sku || id,
        featured: p.featured || false,
        newArrival: p.newArrival || false,
        bestseller: p.bestseller || false,
        variants: p.variants || {},
        specs: specsObj,
        rating: Math.round(rev.avg * 10) / 10,
        reviewCount: rev.count,
      };
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('GET /api/products error:', err);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
