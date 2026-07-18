import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { categoryNavigation } from '@/lib/data/navigation';
import { CategoryNav } from './CategoryNav';
import { CommerceNotice } from './CommerceNotice';

describe('commerce header layers', () => {
  it('publishes the configured shipping and returns offer', () => {
    render(<CommerceNotice />);

    expect(
      screen.getByRole('link', {
        name: /free u\.s\. shipping on orders \$75\+.*7-day return requests/i,
      })
    ).toHaveAttribute('href', '/shipping');
  });

  it('links every catalog category from the top of the storefront', () => {
    render(<CategoryNav />);

    const nav = screen.getByRole('navigation', {
      name: 'Shop by category',
    });
    expect(categoryNavigation).toHaveLength(7);
    for (const item of categoryNavigation) {
      expect(
        screen.getByRole('link', { name: item.label })
      ).toHaveAttribute('href', item.href);
    }
    expect(nav).toBeVisible();
  });
});
