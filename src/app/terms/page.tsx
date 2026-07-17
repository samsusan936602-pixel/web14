import { LegalPage } from '@/components/LegalPage';

export const metadata = {
  title: 'Terms of Service — Driftline',
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="2026-07-17">
      <section>
        <h2 className="font-serif text-xl text-ink">1. Acceptance</h2>
        <p className="mt-2">
          By accessing or using this site, you agree to these Terms. If you do
          not agree, do not use the site.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">2. Accounts</h2>
        <p className="mt-2">
          You are responsible for your account credentials and for activity under
          your account. Provide accurate information and keep it current.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">3. Orders & Pricing</h2>
        <p className="mt-2">
          We reserve the right to refuse or cancel any order. Prices are shown in
          USD and may change without notice. Tax and shipping are calculated at
          checkout.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">4. Intellectual Property</h2>
        <p className="mt-2">
          All site content, trademarks, and product designs are owned by
          Driftline or its licensors. You may not use them without written
          permission.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">5. Disclaimer of Warranties</h2>
        <p className="mt-2">
          The site and products are provided “as is” without warranties of any
          kind, to the maximum extent permitted by law.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">6. Limitation of Liability</h2>
        <p className="mt-2">
          To the fullest extent permitted by law, Driftline is not liable for
          indirect, incidental, or consequential damages arising from use of the
          site or products.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">7. Governing Law</h2>
        <p className="mt-2">
          These Terms are governed by the laws of the State of Colorado, without
          regard to conflict-of-laws principles. The parties consent to the
          exclusive jurisdiction of the state and federal courts located in
          Colorado. This document is a template and must be reviewed by a
          Colorado-licensed attorney before use.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">8. Contact</h2>
        <p className="mt-2">
          Driftline LLC, Colorado, USA. Questions: legal@driftline.example.
        </p>
      </section>
    </LegalPage>
  );
}
