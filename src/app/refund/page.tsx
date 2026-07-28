import { LegalPage } from '@/components/LegalPage';
import { PolicyContact } from '@/components/PolicyContact';
import { siteConfig } from '@/lib/site-config';

const brandName = siteConfig.company.dbaName;

export const metadata = {
  title: `Returns & Refunds | ${brandName}`,
  description: `${brandName} return eligibility, damaged-order, and refund terms.`,
};

export default function RefundPage() {
  return (
    <LegalPage title="Returns & Refunds" updated="July 19, 2026">
      <section>
        <h2 className="font-serif text-2xl text-ink">Seven-day return requests</h2>
        <p className="mt-2">
          You may request a voluntary return within{' '}
          <strong>{siteConfig.returnWindowDays} calendar days</strong> after
          carrier-recorded delivery. Contact us before sending anything. A
          request made within the window does not guarantee acceptance until we
          verify eligibility.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Eligibility</h2>
        <p className="mt-2">
          The item must be unused, complete, and in its original packaging with
          manuals, tags, accessories, and seals intact. We may decline items
          showing installation, water exposure, wear, alteration, misuse, or
          missing parts. Opened consumables and clearance items marked final sale
          are not voluntarily returnable where permitted by law.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Damaged, defective, missing, or incorrect orders</h2>
        <p className="mt-2">
          These issues are handled separately from change-of-mind returns.
          Notify us promptly with the order number, packaging photos, and clear
          photos or video of the issue. Keep all packaging while we investigate.
          We will provide the appropriate replacement, refund, parts, or
          manufacturer-warranty path based on the verified issue and applicable
          law.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Shipping and inspection</h2>
        <p className="mt-2">
          For approved voluntary returns, the customer pays tracked return
          shipping unless we state otherwise. For a verified fulfillment error
          or covered defect, {brandName} supplies instructions and bears reasonable
          return shipping. Unauthorized or postage-due parcels may be rejected.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Refund timing</h2>
        <p className="mt-2">
          After receipt and inspection, we aim to approve or explain the result
          within five business days. Approved refunds are sent to the original
          payment method. Your financial institution may require additional time
          to post the credit. Original expedited shipping is not refundable
          unless required by law or caused by our error.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Start a request</h2>
        <p className="mt-2">
          Include your order number, delivery date, item, reason, and supporting
          images when relevant. Reach us through <PolicyContact />.
        </p>
      </section>
    </LegalPage>
  );
}
