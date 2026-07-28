import { LegalPage } from '@/components/LegalPage';
import { PolicyContact } from '@/components/PolicyContact';
import { siteConfig } from '@/lib/site-config';

const brandName = siteConfig.company.dbaName;

export const metadata = {
  title: `Shipping Policy | ${brandName}`,
  description: `${brandName} order processing, delivery, and shipping terms.`,
};

export default function ShippingPage() {
  return (
    <LegalPage title="Shipping Policy" updated="July 19, 2026">
      <section>
        <h2 className="font-serif text-2xl text-ink">Where we ship</h2>
        <p className="mt-2">
          {brandName} ships within the contiguous
          United States. Alaska, Hawaii, territories, PO boxes, military
          addresses, and international destinations may have restrictions or
          require a separate quote before an order is accepted.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Rates and processing</h2>
        <p className="mt-2">
          Standard shipping is free on eligible merchandise subtotals of
          ${siteConfig.freeShippingThresholdUsd} or more after discounts and
          before tax. Any available rate and estimated delivery window are shown
          before checkout confirmation. Orders normally require one to
          three business days to process, but this is an estimate rather than a
          guarantee.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Delivery estimates</h2>
        <p className="mt-2">
          Carrier transit estimates begin after shipment and may change because
          of weather, remote destinations, service interruptions, or peak
          periods. We will not represent an item as shipped until a carrier
          tracking event or equivalent fulfillment confirmation exists.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Address changes and delays</h2>
        <p className="mt-2">
          Review the address before ordering. Contact us immediately if a change
          is needed; we cannot promise changes after fulfillment begins. If we
          cannot ship within the stated or legally permitted time, we will send
          a delay notice and offer the choices required by applicable law.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Loss, damage, and split shipments</h2>
        <p className="mt-2">
          Orders may arrive in more than one parcel. Report loss or visible
          shipping damage promptly and retain the item and packaging while we
          work with the carrier. Nothing in this policy limits non-waivable
          consumer rights. For help, use <PolicyContact />.
        </p>
      </section>
    </LegalPage>
  );
}
