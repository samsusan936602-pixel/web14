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
    label: 'Focused catalog',
    detail: 'Storage, tools, waterproof gear, and compact electronics.',
  },
  {
    icon: 'shield',
    label: 'Clear product provenance',
    detail: 'Manufacturer and model details remain visible.',
  },
  {
    icon: 'droplet',
    label: 'Seven-day requests',
    detail: 'Request eligible voluntary returns within seven calendar days.',
  },
  {
    icon: 'package',
    label: 'Free U.S. shipping',
    detail: 'On eligible orders of $75 or more.',
  },
] as const;

export const featuredProductSlugs = [
  'berkley-mobile-line-spooler',
  'plano-weekend-tackle-backpack',
  'frabill-whisper-quiet-deluxe-aerator-1592883',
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
