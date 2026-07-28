import { LegalPage } from '@/components/LegalPage';
import { PolicyContact } from '@/components/PolicyContact';
import { siteConfig } from '@/lib/site-config';

const brandName = siteConfig.company.dbaName;

export const metadata = {
  title: `Accessibility | ${brandName}`,
  description: `${brandName} accessibility goals and support channel.`,
};

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility Statement" updated="July 19, 2026">
      <section>
        <h2 className="font-serif text-2xl text-ink">Our goal</h2>
        <p className="mt-2">
          {brandName} aims to provide a storefront that people with disabilities
          can perceive, operate, understand, and use. Our working target is WCAG
          2.2 Level AA. This is a continuing goal, not a claim that every page or
          third-party service has been independently certified.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Current measures</h2>
        <p className="mt-2">
          We use semantic headings and landmarks, keyboard-operable navigation,
          visible focus styles, text alternatives for meaningful images, form
          labels, reduced-motion support, and responsive layouts. We test core
          shopping flows and correct verified barriers as they are found.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Third-party content</h2>
        <p className="mt-2">
          Product media, payment services, and other third-party content may not
          be fully controlled by {brandName}. We still want to help you complete
          the same task through an accessible alternative where reasonably
          possible.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Report a barrier</h2>
        <p className="mt-2">
          Contact <PolicyContact channel="accessibility" /> with the page URL,
          the task you were attempting, your browser or assistive technology if
          you wish to share it, and your preferred response format.
        </p>
      </section>
    </LegalPage>
  );
}
