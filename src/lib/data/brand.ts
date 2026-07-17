import type { CategorySlug } from '@/lib/api/types';

export const primaryNavigation = [
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/shop' },
  { label: 'Journal', href: '/about' },
  { label: 'Our Story', href: '/about' },
] as const;

export const trustPoints = [
  {
    icon: 'mountain',
    label: 'Built in Colorado',
    detail: 'Designed and tested on our home waters.',
  },
  {
    icon: 'shield',
    label: 'Lifetime repair',
    detail: 'We stand behind every piece.',
  },
  {
    icon: 'droplet',
    label: 'Premium materials',
    detail: 'Rugged, refined, and built to last.',
  },
  {
    icon: 'package',
    label: 'Free shipping',
    detail: 'On orders over $75 within the U.S.',
  },
] as const;

export const featuredProductSlugs = [
  'tackle-tote',
  'fly-box-classic',
  'line-wraps-pro',
] as const;

export const brandImages = {
  heroDesktop: '/images/driftline/hero-desktop.webp',
  heroMobile: '/images/driftline/hero-mobile.webp',
  featured: '/images/driftline/featured-collection.webp',
  journal: '/images/driftline/field-journal.webp',
  about: '/images/driftline/about-river.webp',
} as const;

export const catalogImages = {
  'line-storage': '/images/driftline/catalog/line-storage.webp',
  'hook-boxes': '/images/driftline/catalog/hook-boxes.webp',
  'lure-storage': '/images/driftline/catalog/lure-storage.webp',
  tools: '/images/driftline/catalog/tools.webp',
  'tackle-bags': '/images/driftline/catalog/tackle-bags.webp',
  waterproof: '/images/driftline/catalog/waterproof.webp',
  electronics: '/images/driftline/catalog/electronics.webp',
} as const satisfies Record<CategorySlug, string>;
