import { describe, expect, mock, test, vi } from 'bun:test';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { SwitchSelector } from './SwitchSelector';

const CHOICES = [
  { content: 'Off', value: false },
  { content: 'On', value: true },
];

/** Reports the size of an element as soon as it is observed. */
class ImmediateResizeObserver {
  constructor(private readonly callback: () => void) {}

  observe() {
    this.callback();
  }

  unobserve() {}

  disconnect() {}
}

describe('SwitchSelector', () => {
  test('selects and focuses the next choice with the arrow keys', () => {
    const handleChange = mock();
    const { getByRole } = render(
      <SwitchSelector
        aria-label="new-checkout"
        choices={CHOICES}
        value={false}
        onChange={handleChange}
      />
    );
    const offTab = getByRole('tab', { name: 'Off' });
    const onTab = getByRole('tab', { name: 'On' });

    fireEvent.keyDown(offTab, { key: 'ArrowRight' });

    expect(getByRole('tablist', { name: 'new-checkout' })).toBeDefined();
    expect(handleChange).toHaveBeenCalledWith(true);
    expect(onTab.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(onTab);
  });

  test('draws a pill by default and a squircle frame on demand', () => {
    const { getByRole, rerender } = render(
      <SwitchSelector choices={CHOICES} />
    );

    expect(getByRole('tablist').className).toContain('rounded-full');

    rerender(<SwitchSelector choices={CHOICES} shape="squircle" />);

    expect(getByRole('tablist').className).toContain('rounded-xl');
    expect(getByRole('tablist').className).toContain('border-neutral/30');
    expect(getByRole('tablist').className).not.toContain('rounded-full');
  });

  test('ignores the arrow keys when disabled', () => {
    const handleChange = mock();
    const { getByRole } = render(
      <SwitchSelector
        choices={CHOICES}
        value={false}
        onChange={handleChange}
        disabled
      />
    );

    fireEvent.keyDown(getByRole('tab', { name: 'Off' }), { key: 'ArrowRight' });

    expect(handleChange).not.toHaveBeenCalled();
  });

  test('squashes the indicator when another choice is selected', async () => {
    const animate = mock(() => ({ cancel: mock() }));
    const originalAnimate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate =
      animate as unknown as typeof originalAnimate;
    vi.stubGlobal('ResizeObserver', ImmediateResizeObserver);

    try {
      const { getByRole, container } = render(
        <SwitchSelector choices={CHOICES} defaultValue={false} />
      );
      await waitFor(() =>
        expect(container.querySelector('.absolute')).not.toBeNull()
      );
      expect(animate).not.toHaveBeenCalled();

      fireEvent.click(getByRole('tab', { name: 'Off' }));
      expect(animate).not.toHaveBeenCalled();

      fireEvent.click(getByRole('tab', { name: 'On' }));
      expect(animate).toHaveBeenCalled();
    } finally {
      HTMLElement.prototype.animate = originalAnimate;
      vi.unstubAllGlobals();
    }
  });
});
