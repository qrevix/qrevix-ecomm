import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/lib/models/Product';
import { Review } from '@/lib/models/Review';
import { type EcommReview } from '@/lib/types';
import { serializeProduct } from '@/lib/serialize';
import { RecordRecentlyViewed } from '@/components/storefront/record-recently-viewed';
import { ProductPageClient } from './product-page-client';

export const revalidate = 60;

function toEcommReview(doc: any): EcommReview {
  return {
    id: doc._id.toString(),
    productId: doc.productId,
    userId: doc.userId || '',
    userName: doc.userName,
    userEmail: doc.userEmail,
    rating: doc.rating,
    title: doc.title || '',
    comment: doc.comment || '',
    verifiedPurchase: doc.verifiedPurchase || false,
    helpfulCount: doc.helpfulCount || 0,
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt ?? ''),
  };
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  await connectToDatabase();

  const productDoc = await Product.findOne({ slug: params.slug }).lean();
  if (!productDoc) {
    notFound();
  }

  const product = serializeProduct(productDoc);

  const [relatedDocs, reviewDocs] = await Promise.all([
    Product.find({ categoryId: product.categoryId, _id: { $ne: product.id } })
      .limit(4)
      .lean(),
    Review.find({ productId: product.id }).sort({ createdAt: -1 }).lean(),
  ]);

  const relatedProducts = (relatedDocs as any[]).map((d) => serializeProduct(d));
  const initialReviews = (reviewDocs as any[]).map(toEcommReview);

  const reviewCount = initialReviews.length;
  const avgRating =
    reviewCount > 0
      ? initialReviews.reduce((s, r) => s + r.rating, 0) / reviewCount
      : 0;
  product.rating = Math.round(avgRating * 10) / 10;
  product.reviewCount = reviewCount;

  return (
    <>
      <RecordRecentlyViewed
        item={{
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0] ?? '',
          unit: product.unit,
        }}
      />
      <ProductPageClient
        product={product}
        relatedProducts={relatedProducts}
        initialReviews={initialReviews}
      />
    </>
  );
}
