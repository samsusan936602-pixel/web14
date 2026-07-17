import { LegalPage } from '@/components/LegalPage';

export const metadata = {
  title: 'Refund Policy — Driftline',
};

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Return Policy" updated="2026-07-17">
      <section>
        <h2 className="font-serif text-xl text-ink">1. 30-Day Returns</h2>
        <p className="mt-2">
          Unused products in original condition may be returned within 30 days of
          delivery for a full refund of the item price.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">2. Eligibility</h2>
        <p className="mt-2">
          Items must be unused, with tags and original packaging. We cannot
          accept returns on personalized, opened consumables, or items damaged
          through misuse.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">3. Refund Process</h2>
        <p className="mt-2">
          Once we receive and inspect your return, refunds are issued to the
          original payment method within 5–10 business days. You will receive
          email confirmation.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">4. Shipping Costs</h2>
        <p className="mt-2">
          Return shipping is paid by the customer unless the item arrived
          defective or incorrect, in which case we cover it. Original
          outbound shipping is non-refundable except where required by law.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">5. Exchanges</h2>
        <p className="mt-2">
          For a different color or size, return the original and place a new
          order, or contact support to arrange an exchange.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">6. Colorado Notice</h2>
        <p className="mt-2">
          This policy is provided consistent with the Colorado Consumer
          Protection Act. Nothing here limits rights you may have under
          Colorado or federal law. This document is a template and must be
          reviewed by a Colorado-licensed attorney before use.
        </p>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">7. Contact</h2>
        <p className="mt-2">
          Returns & refunds: support@driftline.example.
        </p>
      </section>
    </LegalPage>
  );
}
