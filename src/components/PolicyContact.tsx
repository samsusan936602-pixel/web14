import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export function PolicyContact({
  channel = 'support',
}: {
  channel?: 'support' | 'privacy' | 'accessibility';
}) {
  const email =
    channel === 'privacy'
      ? siteConfig.company.privacyEmail
      : channel === 'accessibility'
        ? siteConfig.company.accessibilityEmail
        : siteConfig.company.supportEmail;

  if (email) {
    return (
      <a className="font-semibold text-ember underline" href={`mailto:${email}`}>
        {email}
      </a>
    );
  }

  return (
    <Link className="font-semibold text-ember underline" href="/contact">
      {siteConfig.company.dbaName} customer support
    </Link>
  );
}
