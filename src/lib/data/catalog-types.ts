import type { Product } from '@/lib/api/types';

export interface CatalogProduct {
  familyId: string;
  slug: string;
  primary: Product;
  variants: Product[];
}
