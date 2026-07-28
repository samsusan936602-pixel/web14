import { render, screen } from '@testing-library/react';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import RootLayout from '@/app/layout';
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
    'Focused catalog',
    'Clear product provenance',
    'Seven-day requests',
    'Free U.S. shipping',
  ];

  it.each([
    ['light', 'bg-bone', 'text-ink'],
    ['dark', 'bg-ink', 'text-ivory'],
  ] as const)(
    'renders every approved trust point in the %s variant',
    (variant, backgroundClass, textClass) => {
      render(<TrustStrip variant={variant} />);

      const group = screen.getByRole('group', {
        name: 'Why shop GERANO PRIME',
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
  it('preserves children with an explicitly visible baseline', () => {
    render(
      <Reveal>
        <p>Visible expedition story</p>
      </Reveal>
    );

    const content = screen.getByText('Visible expedition story');
    expect(content).toBeVisible();
    expect(content.parentElement).toHaveStyle({
      opacity: '1',
      transform: 'translateY(0)',
    });
  });
});

describe('RootLayout', () => {
  it('reveals the skip link only for visible keyboard focus', () => {
    const root = RootLayout({ children: <p>Page content</p> });
    const body = root.props.children as ReactElement<{
      children: ReactNode;
    }>;
    const skipLink = Children.toArray(body.props.children).find(
      (
        child
      ): child is ReactElement<{ href?: string; className?: string }> =>
        isValidElement<{ href?: string; className?: string }>(child) &&
        child.props.href === '#main-content'
    );
    const classes = skipLink?.props.className?.split(' ') ?? [];

    expect(classes).toContain('focus-visible:translate-y-0');
    expect(classes).not.toContain('focus:translate-y-0');
  });
});
