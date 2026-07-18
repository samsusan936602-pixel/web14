import { LegalPage } from '@/components/LegalPage';
import { siteConfig } from '@/lib/site-config';

export const metadata = {
  title: 'Cookie Notice | Driftline',
  description: 'Browser storage and cookie categories used by Driftline.',
};

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Notice" updated="July 19, 2026">
      <section>
        <h2 className="font-serif text-2xl text-ink">What browser storage does</h2>
        <p className="mt-2">
          Cookies and similar technologies can remember state, secure a service,
          measure performance, or support advertising. Local storage remains in
          your browser until it expires or you clear it.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Strictly necessary storage</h2>
        <p className="mt-2">
          The current preview uses local storage for cart contents, mock account
          state, and interface preferences. These functions do not create a real
          account or order on Driftline servers. Clearing site data resets them.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Optional categories</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            Analytics: <strong>{siteConfig.services.analytics ? 'enabled' : 'not enabled'}</strong>
          </li>
          <li>
            Marketing email tracking:{' '}
            <strong>{siteConfig.services.marketingEmail ? 'enabled' : 'not enabled'}</strong>
          </li>
          <li>
            Targeted advertising:{' '}
            <strong>{siteConfig.services.targetedAdvertising ? 'enabled' : 'not enabled'}</strong>
          </li>
        </ul>
        <p className="mt-3">
          Optional categories must remain off until the relevant service,
          disclosure, and consent controls are implemented.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink">Your controls</h2>
        <p className="mt-2">
          You can clear or block storage through browser settings, though the cart
          and account preview may stop working. If optional technologies are
          enabled later, the production site will provide any consent and
          privacy-choice controls required by applicable law.
        </p>
      </section>
    </LegalPage>
  );
}
