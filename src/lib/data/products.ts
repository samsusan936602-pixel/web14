import type { Category, Product } from '@/lib/api/types';
import { sourcedProducts } from './sourced-products';

export const categories: Category[] = [
  { slug: 'line-storage', name: 'Line Storage', tagline: 'Tangle-free spool organization' },
  { slug: 'hook-boxes', name: 'Hook Boxes', tagline: 'Keep every hook accounted for' },
  { slug: 'lure-storage', name: 'Lure Storage', tagline: 'Protect your lure investments' },
  { slug: 'tools', name: 'Tools', tagline: 'Precision gear for the bench' },
  { slug: 'tackle-bags', name: 'Tackle Bags', tagline: 'Carry it all, comfortably' },
  { slug: 'waterproof', name: 'Waterproof Gear', tagline: 'Defy the elements' },
  { slug: 'electronics', name: 'Electronics', tagline: 'Tech for the serious angler' },
];

// Exactly 140 traceable real-world procurement candidates: 20 per category.
export const allProducts: Product[] = sourcedProducts;

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
