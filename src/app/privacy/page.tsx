import { LegalPage } from '@/components/LegalPage';

export const metadata = {
  title: 'Privacy Policy — Driftline',
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="2026-07-17">
      <section>
        <h2 className="font-serif text-xl text-ink">1. Information We Collect</h2>
        <p className="mt-2">
          We collect identifiers (name, email, shipping address, phone),
          commercial information (products viewed, ordered, and cart contents),
          and device/usage data (IP address, browser, and cookies). Payment
          card data, when collected, is processed by a PCI-compliant payment
          processor and is not stored on our servers.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">2. How We Use Information</h2>
        <p className="mt-2">
          To fulfill orders, provide customer support, prevent fraud, improve the
          site, and send transactional and (with consent) marketing
          communications. We do not use personal data for purposes materially
          inconsistent with this policy without notice.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">3. Sharing</h2>
        <p className="mt-2">
          We share data with service providers who help operate the store
          (fulfillment, payments, email, analytics). We do not sell personal
          data. We may disclose data as required by law or to protect rights
          and safety.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">
          4. Your Colorado Privacy Act (CPA) Rights
        </h2>
        <p className="mt-2">
          If you are a Colorado resident, you have the right to: (a) confirm
          whether we process your personal data and access it; (b) correct
          inaccurate data; (c) delete your data; (d) obtain a portable copy;
          and (e) opt out of the sale of personal data and of targeted
          advertising. You may appeal a denial of a request. To exercise these
          rights, contact us using the details in Section 8. We will not
          discriminate against you for exercising your rights.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">5. Cookies</h2>
        <p className="mt-2">
          We use essential cookies for cart and session functionality, and
          optional analytics cookies. You can manage cookies through your
          browser settings.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">6. Data Security & Retention</h2>
        <p className="mt-2">
          We maintain reasonable safeguards. We retain personal data only as long
          as necessary for the purposes described, unless a longer period is
          required by law.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">7. Children</h2>
        <p className="mt-2">
          The site is not directed to children under 13, and we do not knowingly
          collect their data.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">8. Contact</h2>
        <p className="mt-2">
          Driftline LLC, Colorado, USA. Privacy inquiries:
          privacy@driftline.example. This policy is a template and must be
          reviewed by a Colorado-licensed attorney before use.
        </p>
      </section>
    </LegalPage>
  );
}
