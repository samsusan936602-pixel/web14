import {
  SiAmericanexpress,
  SiApplepay,
  SiMastercard,
  SiPaypal,
  SiVisa,
} from 'react-icons/si';
import { siteConfig } from '@/lib/site-config';

const marks = {
  visa: { label: 'Visa', Icon: SiVisa },
  mastercard: { label: 'Mastercard', Icon: SiMastercard },
  amex: { label: 'American Express', Icon: SiAmericanexpress },
  paypal: { label: 'PayPal', Icon: SiPaypal },
  'apple-pay': { label: 'Apple Pay', Icon: SiApplepay },
} as const;

export function PaymentMarks() {
  return (
    <section
      aria-labelledby="payment-options-heading"
      className="border-y border-white/10 bg-moss/35"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <h2
            id="payment-options-heading"
            className="eyebrow text-bone/70"
          >
            Payment options
          </h2>
          <p className="mt-1 text-xs text-bone/45">
            Displayed for checkout planning; availability is confirmed at checkout.
          </p>
        </div>
        <p className="sr-only">
          Payment options shown: Visa, Mastercard, American Express, PayPal,
          and Apple Pay.
        </p>
        <div aria-hidden="true" className="flex flex-wrap items-center gap-6 text-bone/60">
          {siteConfig.displayedPayments.map((payment) => {
            const { Icon, label } = marks[payment];
            return (
              <Icon
                key={payment}
                title={label}
                className="h-7 w-auto max-w-14"
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
