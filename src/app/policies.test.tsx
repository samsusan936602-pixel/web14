import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AccessibilityPage from './accessibility/page';
import ContactPage from './contact/page';
import CookiesPage from './cookies/page';
import PrivacyPage from './privacy/page';
import RefundPage from './refund/page';
import ShippingPage from './shipping/page';
import TermsPage from './terms/page';

describe('storefront policy suite', () => {
  it.each([
    ['Privacy Policy', PrivacyPage],
    ['Returns & Refunds', RefundPage],
    ['Shipping Policy', ShippingPage],
    ['Cookie Notice', CookiesPage],
    ['Accessibility Statement', AccessibilityPage],
    ['Terms of Service', TermsPage],
  ])('renders %s as a customer policy', (title, Page) => {
    render(<Page />);
    expect(screen.getByRole('heading', { name: title, level: 1 })).toBeVisible();
    expect(screen.getByText(/Colorado-licensed attorney/i)).toBeVisible();
  });

  it('states the confirmed seven calendar-day return window', () => {
    render(<RefundPage />);
    expect(screen.getByText(/7 calendar days/i)).toBeVisible();
    expect(screen.queryByText(/30-day returns/i)).not.toBeInTheDocument();
  });

  it('does not fabricate production contact details', () => {
    const { container } = render(<PrivacyPage />);
    expect(container.textContent).not.toMatch(/\.example/i);
    expect(container.textContent).toMatch(/pending launch configuration/i);
  });

  it('renders a support hub without a fake contact form', () => {
    render(<ContactPage />);
    expect(
      screen.getByRole('heading', { name: 'How can we help?' })
    ).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByText(/not fabricated in this preview/i)).toBeVisible();
  });
});
