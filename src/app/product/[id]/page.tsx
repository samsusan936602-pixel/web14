import { notFound } from 'next/navigation';
import { allProducts } from '@/lib/data/products';
import { api } from '@/lib/api/client';
import { ProductView } from '@/components/ProductView';

export function generateStaticParams() {
  return allProducts.map((p) => ({ id: p.id }));
}

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await api.getProduct(params.id);
  if (!product) notFound();
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);
  return <ProductView product={product} related={related} />;
}
