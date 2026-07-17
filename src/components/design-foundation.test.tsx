import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';
import { MediaFrame } from './MediaFrame';
import { Reveal } from './Reveal';
import { SectionIntro } from './SectionIntro';
import { TrustStrip } from './TrustStrip';

beforeAll(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

describe('IconButton', () => {
  it('renders a 44px accessible button using its label as the accessible name', () => {
    render(
      <IconButton label="Open filters">
        <span aria-hidden="true">+</span>
      </IconButton>
    );

    const button = screen.getByRole('button', { name: 'Open filters' });
    expect(button).toHaveAttribute('aria-label', 'Open filters');
    expect(button).toHaveClass('h-11', 'w-11');
  });
});

describe('TrustStrip', () => {
  const approvedLabels = [
    'Built in Colorado',
    'Lifetime repair',
    'Premium materials',
    'Free shipping',
  ];

  it.each([
    ['light', 'bg-bone', 'text-ink'],
    ['dark', 'bg-ink', 'text-ivory'],
  ] as const)(
    'renders every approved trust point in the %s variant',
    (variant, backgroundClass, textClass) => {
      render(<TrustStrip variant={variant} />);

      const group = screen.getByRole('group', {
        name: 'Why shop Driftline',
      });
      expect(group).toHaveClass(backgroundClass, textClass);
      approvedLabels.forEach((label) => {
        expect(screen.getByText(label)).toBeInTheDocument();
      });
    }
  );
});

describe('MediaFrame', () => {
  it('renders responsive picture sources and meaningful image text', () => {
    const { container } = render(
      <MediaFrame
        desktopSrc="/images/river-desktop.webp"
        mobileSrc="/images/river-mobile.webp"
        alt="An angler crossing a mountain river"
      />
    );

    expect(
      screen.getByRole('img', {
        name: 'An angler crossing a mountain river',
      })
    ).toHaveAttribute('src', '/images/river-desktop.webp');
    expect(container.querySelector('picture')).toBeInTheDocument();
    expect(
      container.querySelector('source[media="(max-width: 639px)"]')
    ).toHaveAttribute('srcset', '/images/river-mobile.webp');
  });
});

describe('SectionIntro', () => {
  it('renders its editorial content and optional action', () => {
    render(
      <SectionIntro
        eyebrow="Field notes"
        title="Stories from moving water"
        body="Dispatches, techniques, and considered gear for days outside."
        action={{ label: 'Read the journal', href: '/about' }}
      />
    );

    expect(screen.getByText('Field notes')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Stories from moving water' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Dispatches, techniques, and considered gear for days outside.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Read the journal' })
    ).toHaveAttribute('href', '/about');
  });
});

describe('Reveal', () => {
  it('preserves children without hiding or translating them initially', () => {
    render(
      <Reveal>
        <p>Visible expedition story</p>
      </Reveal>
    );

    const content = screen.getByText('Visible expedition story');
    expect(content).toBeVisible();
    expect(content.parentElement).not.toHaveStyle({ opacity: '0' });
    expect(content.parentElement).not.toHaveStyle({
      transform: 'translateY(18px)',
    });
  });
});
