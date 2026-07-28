import { describe, expect, it } from 'vitest';
import { siteConfig } from './site-config';

describe('public company configuration', () => {
  it('provides the approved DBA and legal business details', () => {
    expect(siteConfig.company).toMatchObject({
      dbaName: 'GERANO PRIME',
      legalName: 'GERANO VELTIS LLC',
      mailingAddress:
        '102 S 200 E, Suite 136, Salt Lake City, UT 84111',
      supportEmail: 'support@geranoprime.com',
      privacyEmail: 'support@geranoprime.com',
      accessibilityEmail: 'support@geranoprime.com',
      phone: '332-265-8883',
    });
  });
});
