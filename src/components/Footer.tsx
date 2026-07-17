'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TrustStrip } from '@/components/TrustStrip';

const footerLinks = {
  Shop: [
    { label: 'All gear', href: '/shop' },
    { label: 'Line storage', href: '/shop?cat=line-storage' },
    { label: 'Tackle bags', href: '/shop?cat=tackle-bags' },
    { label: 'Waterproof gear', href: '/shop?cat=waterproof' },
  ],
  Company: [
    { label: 'Our story', href: '/about' },
    { label: 'Account', href: '/account' },
    { label: 'Cart', href: '/cart' },
  ],
  Legal: [
    { label: 'Privacy policy', href: '/privacy' },
    { label: 'Refund policy', href: '/refund' },
    { label: 'Terms of service', href: '/terms' },
  ],
} as const;

export function Footer() {
  const pathname = usePathname();
  const compact = ['/checkout', '/privacy', '/refund', '/terms'].includes(
    pathname
  );

  return (
    <footer className="border-t border-white/10 bg-ink text-ivory">
      {!compact && (
        <div className="border-b border-white/10">
          <TrustStrip variant="dark" />
        </div>
      )}

      <div
        className={`mx-auto max-w-7xl px-5 sm:px-8 ${
          compact ? 'py-8' : 'py-12 lg:py-16'
        }`}
      >
        <div
          className={`grid gap-10 ${
            compact
              ? 'md:grid-cols-[1fr_auto]'
              : 'md:grid-cols-2 lg:grid-cols-[1.6fr_repeat(3,1fr)]'
          }`}
        >
          <div className={compact ? '' : 'max-w-md'}>
            <Link
              href="/"
              aria-label="Driftline home"
              className="font-serif text-2xl tracking-[0.16em]"
            >
              DRIFTLINE
            </Link>
            <p className="mt-5 max-w-sm font-serif text-xl leading-relaxed text-white/75">
              Considered fishing gear for a life shaped by moving water.
            </p>
          </div>

          {compact ? (
            <nav
              aria-label="Footer legal links"
              className="flex flex-wrap items-start gap-x-6 gap-y-3 text-sm text-white/65"
            >
              {footerLinks.Legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-amber"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ) : (
            Object.entries(footerLinks).map(([heading, links]) => (
              <div key={heading}>
                <h2 className="eyebrow text-amber">{heading}</h2>
                <ul className="mt-5 space-y-3 text-sm text-white/65">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-ivory"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Driftline. Built for the water.</p>
          <p>Designed and tested in Colorado.</p>
        </div>
      </div>
    </footer>
  );
}
