import { Product, Category, CategorySlug, Variant, Spec } from '@/lib/api/types';
import { productImage } from './placeholder';

export const categories: Category[] = [
  { slug: 'line-storage', name: 'Line Storage', tagline: 'Tangle-free spool organization' },
  { slug: 'hook-boxes', name: 'Hook Boxes', tagline: 'Keep every hook accounted for' },
  { slug: 'lure-storage', name: 'Lure Storage', tagline: 'Protect your lure investments' },
  { slug: 'tools', name: 'Tools', tagline: 'Precision gear for the bench' },
  { slug: 'tackle-bags', name: 'Tackle Bags', tagline: 'Carry it all, comfortably' },
  { slug: 'waterproof', name: 'Waterproof Gear', tagline: 'Defy the elements' },
  { slug: 'electronics', name: 'Electronics', tagline: 'Tech for the serious angler' },
];

interface Model {
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;
  blurb: string;
  specs: Spec[];
  colors: string[];
  tags: string[];
  rating: number;
  reviews: number;
}

// 26 base models x 2 colors = 52 sellable SKUs.
const models: Model[] = [
  // line-storage
  { slug: 'line-wraps-pro', name: 'Line Wraps Pro', category: 'line-storage', price: 38, blurb: 'Magnetic-closure wraps hold up to 8 spools tangle-free.', specs: [{ label: 'Material', value: 'Anodized aluminum' }, { label: 'Capacity', value: '8 spools' }, { label: 'Weight', value: '180g' }], colors: ['Ink', 'Moss'], tags: ['storage', 'line'], rating: 4.8, reviews: 212 },
  { slug: 'spool-wallet', name: 'Spool Wallet', category: 'line-storage', price: 29, blurb: 'Slim wallet for 4 spools, fits any vest pocket.', specs: [{ label: 'Material', value: 'Ripstop nylon' }, { label: 'Capacity', value: '4 spools' }, { label: 'Weight', value: '90g' }], colors: ['Ink', 'Moss'], tags: ['storage', 'travel'], rating: 4.6, reviews: 98 },
  { slug: 'braid-wraps', name: 'Braid Wraps', category: 'line-storage', price: 32, blurb: 'Color-coded wraps for braid backing management.', specs: [{ label: 'Material', value: 'Neoprene' }, { label: 'Set', value: '6 wraps' }, { label: 'Weight', value: '120g' }], colors: ['Ink', 'Amber'], tags: ['storage', 'line'], rating: 4.5, reviews: 64 },
  { slug: 'line-spool-box', name: 'Line Spool Box', category: 'line-storage', price: 45, blurb: 'Rigid box holds 12 spools with foam insert.', specs: [{ label: 'Material', value: 'ABS plastic' }, { label: 'Capacity', value: '12 spools' }, { label: 'Weight', value: '420g' }], colors: ['Ink', 'Moss'], tags: ['storage', 'box'], rating: 4.7, reviews: 141 },

  // hook-boxes
  { slug: 'hook-organizer', name: 'Hook Organizer', category: 'hook-boxes', price: 24, blurb: '36-compartment organizer for terminal tackle.', specs: [{ label: 'Material', value: 'PP plastic' }, { label: 'Compartments', value: '36' }, { label: 'Weight', value: '210g' }], colors: ['Ink', 'Moss'], tags: ['hooks', 'storage'], rating: 4.6, reviews: 176 },
  { slug: 'fly-box-classic', name: 'Fly Box Classic', category: 'hook-boxes', price: 34, blurb: 'Magnetic fly box with silicone slits.', specs: [{ label: 'Material', value: 'Aluminum' }, { label: 'Capacity', value: '60 flies' }, { label: 'Weight', value: '150g' }], colors: ['Ink', 'Moss'], tags: ['flies', 'storage'], rating: 4.9, reviews: 233 },
  { slug: 'hook-case-24', name: 'Hook Case 24', category: 'hook-boxes', price: 19, blurb: 'Compact waterproof case for 24 hook sizes.', specs: [{ label: 'Material', value: 'ABS' }, { label: 'Capacity', value: '24' }, { label: 'Weight', value: '120g' }], colors: ['Ink', 'Moss'], tags: ['hooks'], rating: 4.4, reviews: 87 },
  { slug: 'micro-hook-tin', name: 'Micro Hook Tin', category: 'hook-boxes', price: 15, blurb: 'Pocket tin for micro jigs and hooks.', specs: [{ label: 'Material', value: 'Steel' }, { label: 'Capacity', value: '30' }, { label: 'Weight', value: '80g' }], colors: ['Ink', 'Amber'], tags: ['hooks', 'pocket'], rating: 4.3, reviews: 52 },

  // lure-storage
  { slug: 'lure-case-36', name: 'Lure Case 36', category: 'lure-storage', price: 42, blurb: 'Foam-padded case holds 36 hard baits.', specs: [{ label: 'Material', value: 'EVA' }, { label: 'Capacity', value: '36' }, { label: 'Weight', value: '540g' }], colors: ['Ink', 'Moss'], tags: ['lures', 'storage'], rating: 4.7, reviews: 159 },
  { slug: 'lure-wrap', name: 'Lure Wrap', category: 'lure-storage', price: 26, blurb: 'Roll-up wrap for 20 lures, tangle-free.', specs: [{ label: 'Material', value: 'Neoprene' }, { label: 'Capacity', value: '20' }, { label: 'Weight', value: '160g' }], colors: ['Ink', 'Moss'], tags: ['lures'], rating: 4.5, reviews: 73 },
  { slug: 'tackle-tray', name: 'Tackle Tray', category: 'lure-storage', price: 22, blurb: 'Utility tray with adjustable dividers.', specs: [{ label: 'Material', value: 'PP' }, { label: 'Dividers', value: '6' }, { label: 'Weight', value: '200g' }], colors: ['Ink', 'Moss'], tags: ['storage', 'tray'], rating: 4.4, reviews: 61 },
  { slug: 'crankbait-box', name: 'Crankbait Box', category: 'lure-storage', price: 38, blurb: 'Deep dive spots for crankbaits.', specs: [{ label: 'Material', value: 'ABS' }, { label: 'Capacity', value: '18' }, { label: 'Weight', value: '380g' }], colors: ['Ink', 'Amber'], tags: ['lures', 'box'], rating: 4.6, reviews: 112 },

  // tools
  { slug: 'plier-combo', name: 'Plier Combo', category: 'tools', price: 56, blurb: 'Split-ring pliers with line cutter and sheath.', specs: [{ label: 'Material', value: 'Stainless' }, { label: 'Length', value: '7in' }, { label: 'Weight', value: '240g' }], colors: ['Ink', 'Moss'], tags: ['tools', 'pliers'], rating: 4.8, reviews: 201 },
  { slug: 'line-scissors', name: 'Line Scissors', category: 'tools', price: 18, blurb: 'Precision scissors for mono and braid.', specs: [{ label: 'Material', value: 'Titanium' }, { label: 'Length', value: '5in' }, { label: 'Weight', value: '60g' }], colors: ['Ink', 'Moss'], tags: ['tools'], rating: 4.5, reviews: 88 },
  { slug: 'forceps-pro', name: 'Forceps Pro', category: 'tools', price: 21, blurb: 'Locking forceps for hook removal.', specs: [{ label: 'Material', value: 'Stainless' }, { label: 'Length', value: '6in' }, { label: 'Weight', value: '70g' }], colors: ['Ink', 'Moss'], tags: ['tools', 'forceps'], rating: 4.6, reviews: 134 },
  { slug: 'hook-remover', name: 'Hook Remover', category: 'tools', price: 27, blurb: 'Rubber-jaw remover for safe release.', specs: [{ label: 'Material', value: 'Aluminum' }, { label: 'Length', value: '8in' }, { label: 'Weight', value: '110g' }], colors: ['Ink', 'Amber'], tags: ['tools'], rating: 4.4, reviews: 79 },

  // tackle-bags
  { slug: 'tackle-tote', name: 'Tackle Tote', category: 'tackle-bags', price: 89, blurb: 'Rigid tote with 3 tackle trays included.', specs: [{ label: 'Material', value: '600D polyester' }, { label: 'Trays', value: '3' }, { label: 'Weight', value: '1.4kg' }], colors: ['Ink', 'Moss'], tags: ['bag', 'storage'], rating: 4.7, reviews: 167 },
  { slug: 'sling-pack', name: 'Sling Pack', category: 'tackle-bags', price: 110, blurb: 'Hands-free sling with rod tube holder.', specs: [{ label: 'Material', value: 'Ripstop' }, { label: 'Volume', value: '12L' }, { label: 'Weight', value: '0.9kg' }], colors: ['Ink', 'Moss'], tags: ['bag', 'sling'], rating: 4.8, reviews: 142 },
  { slug: 'bank-bag', name: 'Bank Bag', category: 'tackle-bags', price: 75, blurb: 'Lightweight bank bag with shoulder strap.', specs: [{ label: 'Material', value: 'PVC' }, { label: 'Volume', value: '20L' }, { label: 'Weight', value: '0.7kg' }], colors: ['Ink', 'Moss'], tags: ['bag'], rating: 4.5, reviews: 93 },

  // waterproof
  { slug: 'dry-bag-20l', name: 'Dry Bag 20L', category: 'waterproof', price: 64, blurb: 'Roll-top dry bag, IPX6 waterproof.', specs: [{ label: 'Material', value: 'TPU' }, { label: 'Volume', value: '20L' }, { label: 'Weight', value: '380g' }], colors: ['Ink', 'Moss'], tags: ['waterproof', 'bag'], rating: 4.7, reviews: 188 },
  { slug: 'phone-pouch', name: 'Phone Pouch', category: 'waterproof', price: 29, blurb: 'Touchscreen-friendly waterproof pouch.', specs: [{ label: 'Material', value: 'TPU' }, { label: 'Fits', value: 'up to 7in' }, { label: 'Weight', value: '60g' }], colors: ['Ink', 'Moss'], tags: ['waterproof', 'phone'], rating: 4.3, reviews: 121 },
  { slug: 'waterproof-case', name: 'Waterproof Case', category: 'waterproof', price: 39, blurb: 'Hard case for electronics, IP67.', specs: [{ label: 'Material', value: 'ABS' }, { label: 'Rating', value: 'IP67' }, { label: 'Weight', value: '220g' }], colors: ['Ink', 'Moss'], tags: ['waterproof', 'case'], rating: 4.6, reviews: 104 },
  { slug: 'deck-bag', name: 'Deck Bag', category: 'waterproof', price: 95, blurb: 'Mounts to kayak deck, fully sealed.', specs: [{ label: 'Material', value: 'PVC' }, { label: 'Volume', value: '15L' }, { label: 'Weight', value: '1.1kg' }], colors: ['Ink', 'Amber'], tags: ['waterproof', 'bag'], rating: 4.5, reviews: 67 },

  // electronics
  { slug: 'fish-finder-mini', name: 'Fish Finder Mini', category: 'electronics', price: 149, blurb: 'Castable sonar with app mapping.', specs: [{ label: 'Battery', value: '10h' }, { label: 'Range', value: '50m' }, { label: 'Weight', value: '90g' }], colors: ['Ink', 'Moss'], tags: ['electronics', 'sonar'], rating: 4.4, reviews: 156 },
  { slug: 'digital-scale', name: 'Digital Scale', category: 'electronics', price: 35, blurb: '40lb scale with tape and grip.', specs: [{ label: 'Max', value: '40lb' }, { label: 'Battery', value: '2xAA' }, { label: 'Weight', value: '180g' }], colors: ['Ink', 'Moss'], tags: ['electronics', 'scale'], rating: 4.6, reviews: 119 },
  { slug: 'headlamp-pro', name: 'Headlamp Pro', category: 'electronics', price: 33, blurb: 'Rechargeable 500-lumen headlamp.', specs: [{ label: 'Lumens', value: '500' }, { label: 'Battery', value: 'USB-C' }, { label: 'Weight', value: '95g' }], colors: ['Ink', 'Moss'], tags: ['electronics', 'light'], rating: 4.7, reviews: 98 },
];

function colorBg(c: string): string {
  if (c === 'Moss') return '#4A5D4E';
  if (c === 'Amber') return '#C8743A';
  return '#1A1D1A';
}

export const allProducts: Product[] = models.flatMap((m) =>
  m.colors.map((color, idx) => {
    const id = `${m.slug}-${color.toLowerCase()}`;
    const bg = colorBg(color);
    const images = [0, 1, 2].map((v) => productImage(m.name, bg, v));
    const variants: Variant[] = [
      {
        name: 'Color',
        options: m.colors.map((c) => ({
          label: c,
          value: c.toLowerCase(),
          available: true,
        })),
      },
    ];
    return {
      id,
      sku: `DL-${m.slug.slice(0, 3).toUpperCase()}-${String(idx + 1).padStart(2, '0')}-${color.slice(0, 1).toUpperCase()}`,
      title: m.name,
      category: m.category,
      price: m.price,
      currency: 'USD' as const,
      images,
      description: m.blurb,
      specs: m.specs,
      attributes: { Color: color, Category: m.category },
      variants,
      tags: m.tags,
      stock: 24,
      rating: m.rating,
      reviews: m.reviews,
    };
  })
);

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
