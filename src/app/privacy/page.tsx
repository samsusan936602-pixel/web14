import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { PolicyContact } from '@/components/PolicyContact';
import { siteConfig } from '@/lib/site-config';

export const metadata = {
  title: 'Privacy Policy | Driftline',
  description: 'How Driftline handles personal data and privacy requests.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="July 19, 2026">
      <section>
        <h2 className="font-serif text-2xl text-ink">Scope and current preview</h2>
        <p className="mt-2">
          This policy describes information handled through Driftline&apos;s
          storefront, customer support, and future order services. In the current
          preview, cart and mock-account data are stored in your browser. The
          preview does not submit a real payment or create a fulfillable order.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Information we handle</h2>
        <p className="mt-2">
          Depending on how you interact with us, this may include identifiers
          and contact details; shipping and billing details; order, return, and
          support history; communications; browser and device information;
          approximate location derived from IP address; and cookie or local
          storage identifiers. A live payment processor may receive payment
          credentials directly; Driftline should not store full card numbers.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Sources and purposes</h2>
        <p className="mt-2">
          We receive information from you, your browser, service providers,
          carriers, and fraud-prevention partners. We use it to operate the site,
          process and deliver accepted orders, provide support, prevent fraud,
          maintain records, comply with law, and improve reliability. Marketing
          messages are sent only when lawfully permitted and include an opt-out.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Disclosure</h2>
        <p className="mt-2">
          Information may be disclosed to vendors performing hosting, commerce,
          payments, delivery, communications, security, accounting, or legal
          services; to authorities when required; and as part of a business
          transaction. Vendors are limited to information reasonably needed for
          their role. We do not currently sell personal data or use it for
          targeted advertising.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Cookies and browser storage</h2>
        <p className="mt-2">
          Essential browser storage supports cart, interface, and mock account
          state. Analytics are currently{' '}
          <strong>{siteConfig.services.analytics ? 'enabled' : 'not enabled'}</strong>,
          and targeted advertising is{' '}
          <strong>
            {siteConfig.services.targetedAdvertising ? 'enabled' : 'not enabled'}
          </strong>
          . See the <Link className="text-ember underline" href="/cookies">Cookie Notice</Link>{' '}
          for controls and current categories.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Retention and security</h2>
        <p className="mt-2">
          We retain data only as reasonably necessary for the stated purpose,
          legal obligations, dispute resolution, security, and recordkeeping.
          Duration varies by data type and relationship. We use reasonable
          administrative, technical, and physical safeguards, but no system or
          transmission can be guaranteed completely secure.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Your choices and US state rights</h2>
        <p className="mt-2">
          Subject to applicable law, you may request access, correction,
          deletion, or a portable copy, and may opt out of sale, targeted
          advertising, or certain profiling. Colorado residents may appeal a
          denied request. We will explain verification steps and will not
          discriminate for exercising a protected right. Authorized agents may
          submit requests when legally permitted and properly documented.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Universal opt-out signals</h2>
        <p className="mt-2">
          If we later engage in processing covered by an opt-out right, the
          production service must recognize legally required universal opt-out
          mechanisms, including qualifying Global Privacy Control signals. The
          current preview does not conduct sale or targeted-advertising
          processing.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Children and changes</h2>
        <p className="mt-2">
          The service is not directed to children under 13, and we do not
          knowingly collect their personal data. We may update this policy and
          will post the revised date and provide additional notice when required.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Privacy requests</h2>
        <p className="mt-2">
          Submit a request or appeal through <PolicyContact channel="privacy" />.
          Production contact and controller identity will be published before
          launch.
        </p>
      </section>
    </LegalPage>
  );
}
