import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QuantityControl } from './QuantityControl';

describe('QuantityControl', () => {
  it('prevents decrementing below the minimum and announces the value', () => {
    const onChange = vi.fn();
    render(<QuantityControl value={1} onChange={onChange} />);

    expect(screen.getByRole('button', { name: /decrease quantity/i })).toBeDisabled();
    expect(screen.getByText('1')).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});
