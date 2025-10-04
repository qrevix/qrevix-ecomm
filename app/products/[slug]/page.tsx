import { notFound } from 'next/navigation';
import { products } from '@/lib/data';
import { ProductPageClient } from './product-page-client';

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = products.find(p => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  return <ProductPageClient product={product} />;
}
