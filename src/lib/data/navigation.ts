import { categories } from '@/lib/data/products';

export const primaryNavigation = [
  { label: 'Shop all', href: '/shop' },
  { label: 'Top rated', href: '/shop?sort=rating' },
  { label: 'Our story', href: '/about' },
  { label: 'Support', href: '/contact' },
] as const;

export const categoryNavigation = categories.map((category) => ({
  label: category.name,
  href: `/shop?cat=${category.slug}`,
  slug: category.slug,
}));
