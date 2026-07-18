import Link from 'next/link';
import { Accessibility, Mail, PackageSearch, RotateCcw, Shield } from 'lucide-react';
import { siteConfig } from '@/lib/site-config';

export const metadata = {
  title: 'Contact & Support | Driftline',
  description: 'Get order, return, privacy, and accessibility help from Driftline.',
};

const topics = [
  {
    title: 'Order help',
    detail: 'Questions about an order, shipping address, or delivery.',
    href: '/shipping',
    Icon: PackageSearch,
  },
  {
    title: 'Return request',
    detail: 'Review eligibility before starting a seven-day return request.',
    href: '/refund',
    Icon: RotateCcw,
  },
  {
    title: 'Privacy request',
    detail: 'Access, correction, deletion, opt-out, or appeal requests.',
    href: '/privacy',
    Icon: Shield,
  },
  {
    title: 'Accessibility',
    detail: 'Report a barrier or ask for help in another format.',
    href: '/accessibility',
    Icon: Accessibility,
  },
] as const;

export default function ContactPage() {
  const supportEmail = siteConfig.company.supportEmail;

  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="eyebrow text-amber">Customer support</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl sm:text-7xl">
            How can we help?
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-bone/65">
            Choose the closest topic so you can review the right policy and send
            the details needed for a useful response.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
          {topics.map(({ title, detail, href, Icon }) => (
            <Link
              key={title}
              href={href}
              className="group bg-ivory p-7 transition-colors hover:bg-white sm:p-9"
            >
              <Icon aria-hidden="true" className="h-6 w-6 text-ember" strokeWidth={1.5} />
              <h2 className="mt-6 font-serif text-2xl">{title}</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">{detail}</p>
              <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-ember">
                View details →
              </span>
            </Link>
          ))}
        </div>
        <section className="mt-12 border-t border-line pt-8">
          <Mail aria-hidden="true" className="h-6 w-6 text-ember" strokeWidth={1.5} />
          <h2 className="mt-5 font-serif text-3xl">Contact channel</h2>
          {supportEmail ? (
            <p className="mt-3 text-muted">
              Email{' '}
              <a className="font-semibold text-ember underline" href={`mailto:${supportEmail}`}>
                {supportEmail}
              </a>
              . Include your order number when applicable.
            </p>
          ) : (
            <p className="mt-3 max-w-2xl text-muted">
              Support email, mailing address, and business phone are intentionally
              not fabricated in this preview. They are required production
              configuration and must be published before launch.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
