const enabled = (value: string | undefined) => value === 'true';

export const siteConfig = {
  mode:
    process.env.NEXT_PUBLIC_SITE_MODE === 'production'
      ? 'production'
      : 'preview',
  returnWindowDays: 7,
  freeShippingThresholdUsd: 75,
  shippingRegion: 'United States',
  company: {
    dbaName:
      process.env.NEXT_PUBLIC_COMPANY_DBA_NAME?.trim() || 'GERANO PRIME',
    legalName:
      process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME?.trim() ||
      'GERANO VELTIS LLC',
    mailingAddress:
      process.env.NEXT_PUBLIC_COMPANY_ADDRESS?.trim() ||
      '102 S 200 E, Suite 136, Salt Lake City, UT 84111',
    supportEmail:
      process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ||
      'support@geranoprime.com',
    privacyEmail:
      process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() ||
      'support@geranoprime.com',
    accessibilityEmail:
      process.env.NEXT_PUBLIC_ACCESSIBILITY_EMAIL?.trim() ||
      'support@geranoprime.com',
    phone:
      process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || '332-265-8883',
  },
  displayedPayments: [
    'visa',
    'mastercard',
    'amex',
    'paypal',
    'apple-pay',
  ],
  services: {
    analytics: enabled(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED),
    marketingEmail: enabled(
      process.env.NEXT_PUBLIC_MARKETING_EMAIL_ENABLED
    ),
    targetedAdvertising: enabled(
      process.env.NEXT_PUBLIC_TARGETED_ADVERTISING_ENABLED
    ),
    livePayments: enabled(
      process.env.NEXT_PUBLIC_LIVE_PAYMENTS_ENABLED
    ),
    destinationTax: enabled(
      process.env.NEXT_PUBLIC_DESTINATION_TAX_ENABLED
    ),
  },
  legalReviewed: enabled(process.env.NEXT_PUBLIC_LEGAL_REVIEWED),
} as const;

export const companyDetailsPending = Object.values(
  siteConfig.company
).some((value) => !value);
