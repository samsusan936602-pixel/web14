export function formatUSD(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(n);
}

// Colorado state sales tax (simplified 2.9% state rate) — adjust per jurisdiction at launch.
export function coTax(subtotal: number): number {
  return Math.round(subtotal * 0.029 * 100) / 100;
}

export function shipping(subtotal: number): number {
  return subtotal >= 75 ? 0 : 6;
}
