'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PaymentMarks } from '@/components/PaymentMarks';
import { categoryNavigation } from '@/lib/data/navigation';
import { siteConfig } from '@/lib/site-config';

const helpLinks = [
  { label: 'Shipping policy', href: '/shipping' },
  { label: 'Returns & refunds', href: '/refund' },
  { label: 'Order support', href: '/contact?topic=order' },
  { label: 'Contact us', href: '/contact' },
] as const;

const companyLinks = [
  { label: 'Our story', href: '/about' },
  { label: 'Account', href: '/account' },
  { label: 'Cart', href: '/cart' },
] as const;

const legalLinks = [
  { label: 'Privacy policy', href: '/privacy' },
  { label: 'Terms of service', href: '/terms' },
  { label: 'Cookie notice', href: '/cookies' },
  { label: 'Accessibility', href: '/accessibility' },
] as const;

const compactRoutes = [
  '/checkout',
  '/privacy',
  '/refund',
  '/terms',
  '/shipping',
  '/cookies',
  '/accessibility',
  '/contact',
];

function FooterLinkList({
  heading,
  label,
  links,
}: {
  heading: string;
  label: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <nav aria-label={label}>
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
    </nav>
  );
}

export function Footer() {
  const pathname = usePathname();
  const compact = compactRoutes.includes(pathname);

  return (
    <footer className="border-t border-white/10 bg-ink text-ivory">
      <div
        className={`mx-auto max-w-7xl px-5 sm:px-8 ${
          compact ? 'py-10' : 'py-14 lg:py-20'
        }`}
      >
        <div
          className={`grid gap-12 ${
            compact
              ? 'md:grid-cols-[1fr_1.4fr]'
              : 'md:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_1fr_1fr]'
          }`}
        >
          <div className="max-w-md">
            <Link
              href="/"
              aria-label={`${siteConfig.company.dbaName} home`}
              className="font-serif text-2xl tracking-[0.16em]"
            >
              {siteConfig.company.dbaName}
            </Link>
            <p className="mt-5 max-w-sm font-serif text-xl leading-relaxed text-white/75">
              A focused selection of fishing storage, tools, waterproof gear,
              and compact electronics.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex border-b border-ember pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-amber transition-colors hover:text-white"
            >
              Get order help
            </Link>
          </div>

          {compact ? (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              <FooterLinkList
                heading="Help"
                label="Footer help links"
                links={helpLinks}
              />
              <FooterLinkList
                heading="Company"
                label="Footer company links"
                links={companyLinks}
              />
              <FooterLinkList
                heading="Legal"
                label="Footer legal links"
                links={legalLinks}
              />
            </div>
          ) : (
            <>
              <FooterLinkList
                heading="Shop"
                label="Footer shop links"
                links={[
                  { label: 'All gear', href: '/shop' },
                  ...categoryNavigation,
                ]}
              />
              <FooterLinkList
                heading="Help"
                label="Footer help links"
                links={helpLinks}
              />
              <div className="grid grid-cols-2 gap-8 lg:grid-cols-1">
                <FooterLinkList
                  heading="Company"
                  label="Footer company links"
                  links={companyLinks}
                />
                <FooterLinkList
                  heading="Legal"
                  label="Footer legal links"
                  links={legalLinks}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <PaymentMarks />

      <section
        aria-labelledby="business-information-heading"
        className="border-b border-white/10 bg-white/[0.025]"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:px-8 md:grid-cols-3">
          <div>
            <h2
              id="business-information-heading"
              className="eyebrow text-amber"
            >
              Business information
            </h2>
            <p className="mt-3 text-sm text-white/70">
              {siteConfig.company.legalName}
            </p>
            <p className="mt-1 text-sm text-white/55">
              Doing business as {siteConfig.company.dbaName}
            </p>
          </div>
          <div>
            <h2 className="eyebrow text-amber">Legal business address</h2>
            <address className="mt-3 max-w-xs text-sm not-italic leading-6 text-white/70">
              {siteConfig.company.mailingAddress}
            </address>
          </div>
          <div>
            <h2 className="eyebrow text-amber">Customer support</h2>
            <div className="mt-3 space-y-2 text-sm text-white/70">
              <p>
                <a
                  href={`mailto:${siteConfig.company.supportEmail}`}
                  className="transition-colors hover:text-white"
                >
                  {siteConfig.company.supportEmail}
                </a>
              </p>
              <p>
                <a
                  href="tel:+13322658883"
                  className="transition-colors hover:text-white"
                >
                  +1 (332) 265-8883
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 {siteConfig.company.dbaName}. All rights reserved.</p>
        <p>Product names and marks belong to their respective owners.</p>
      </div>
    </footer>
  );
}
