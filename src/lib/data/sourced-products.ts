import type { Product } from '@/lib/api/types';
import catalog from './real-products.generated.json';

/**
 * Procurement catalog built from traceable manufacturer product data. Media
 * authorization status is recorded per family. Prices and stock are Driftline
 * planning values, not supplier feeds.
 */
export const sourcedProducts = catalog as unknown as Product[];
