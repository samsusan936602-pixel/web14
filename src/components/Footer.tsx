import Link from 'next/link';

const shopLinks = [
  ['Line Storage', '/shop?cat=line-storage'],
  ['Hook Boxes', '/shop?cat=hook-boxes'],
  ['Lure Storage', '/shop?cat=lure-storage'],
  ['Tools', '/shop?cat=tools'],
  ['Tackle Bags', '/shop?cat=tackle-bags'],
  ['Waterproof Gear', '/shop?cat=waterproof'],
  ['Electronics', '/shop?cat=electronics'],
];

export function Footer() {
  return (
    <footer className="bg-ink text-bone">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="font-serif text-xl">DRIFTLINE</div>
          <p className="mt-2 text-sm text-muted">
            Premium fishing lifestyle gear. Est. Colorado.
          </p>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold">Shop</div>
          <ul className="space-y-1 text-sm text-muted">
            {shopLinks.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-ember">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold">Company</div>
          <ul className="space-y-1 text-sm text-muted">
            <li>
              <Link href="/about" className="transition-colors hover:text-ember">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/account" className="transition-colors hover:text-ember">
                Account
              </Link>
            </li>
            <li>
              <Link href="/cart" className="transition-colors hover:text-ember">
                Cart
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold">Legal</div>
          <ul className="space-y-1 text-sm text-muted">
            <li>
              <Link href="/privacy" className="transition-colors hover:text-ember">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/refund" className="transition-colors hover:text-ember">
                Refund Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="transition-colors hover:text-ember">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-muted">
        © 2026 Driftline. Privacy · Refund · Terms · Built for the water.
      </div>
    </footer>
  );
}
