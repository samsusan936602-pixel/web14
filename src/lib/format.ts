export function formatUSD(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(n);
}

export function shipping(subtotal: number): number {
  return subtotal >= siteConfig.freeShippingThresholdUsd ? 0 : 6;
}
import { siteConfig } from '@/lib/site-config';
