import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/mongodb';
import { Product } from '@/lib/models/Product';
import { Review } from '@/lib/models/Review';
import { nameToSlug, type EcommProduct, type EcommReview } from '@/lib/types';
import { ProductPageClient } from './product-page-client';

export const revalidate = 60;

function toEcommProduct(doc: any): EcommProduct {
  const specsObj: Record<string, string> = {};
  if (doc.specs instanceof Map) {
    doc.specs.forEach((v: string, k: string) => {
      specsObj[k] = v;
    });
  } else if (doc.specs && typeof doc.specs === 'object') {
    Object.assign(specsObj, doc.specs);
  }

  const id = doc._id.toString();
  return {
    id,
    name: doc.name,
    slug: doc.slug || nameToSlug(doc.name),
    description: doc.description || '',
    price: doc.price,
    compareAtPrice: doc.compareAtPrice,
    categoryId: doc.categoryId || '',
    categoryName: doc.categoryName || '',
    images: doc.images || [],
    stock: doc.stock || 0,
    unit: doc.unit || 'piece',
    moq: doc.moq || 1,
    sku: doc.sku || id,
    featured: doc.featured || false,
    newArrival: doc.newArrival || false,
    bestseller: doc.bestseller || false,
    variants: doc.variants || {},
    specs: specsObj,
    rating: 0,
    reviewCount: 0,
  };
}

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

  const product = toEcommProduct(productDoc);

  const [relatedDocs, reviewDocs] = await Promise.all([
    Product.find({ categoryId: product.categoryId, _id: { $ne: product.id } })
      .limit(4)
      .lean(),
    Review.find({ productId: product.id }).sort({ createdAt: -1 }).lean(),
  ]);

  const relatedProducts = (relatedDocs as any[]).map(toEcommProduct);
  const initialReviews = (reviewDocs as any[]).map(toEcommReview);

  const reviewCount = initialReviews.length;
  const avgRating =
    reviewCount > 0
      ? initialReviews.reduce((s, r) => s + r.rating, 0) / reviewCount
      : 0;
  product.rating = Math.round(avgRating * 10) / 10;
  product.reviewCount = reviewCount;

  return (
    <ProductPageClient
      product={product}
      relatedProducts={relatedProducts}
      initialReviews={initialReviews}
    />
  );
}
