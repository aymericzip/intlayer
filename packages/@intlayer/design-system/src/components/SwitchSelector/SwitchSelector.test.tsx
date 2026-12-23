import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render } from '@testing-library/react';
import { SwitchSelector } from './SwitchSelector';

const CHOICES = [
  { content: 'Off', value: false },
  { content: 'On', value: true },
];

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
});
