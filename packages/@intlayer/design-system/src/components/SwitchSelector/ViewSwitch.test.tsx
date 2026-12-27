import { describe, expect, it, mock } from 'bun:test';
import { LayoutGrid, List } from '@components/Icons';
import { fireEvent, render, screen } from '@testing-library/react';
import { ViewSwitch } from './ViewSwitch';

describe('ViewSwitch', () => {
  it('names each icon by its label and selects the clicked view', () => {
    const handleChange = mock();

    render(
      <ViewSwitch
        label="View"
        value="list"
        onChange={handleChange}
        options={[
          { value: 'list', label: 'List view', Icon: List },
          { value: 'grid', label: 'Grid view', Icon: LayoutGrid },
        ]}
      />
    );

    const listTab = screen.getByRole('tab', { name: 'List view' });
    const gridTab = screen.getByRole('tab', { name: 'Grid view' });

    expect(listTab.getAttribute('aria-selected')).toBe('true');
    // The popover replaces the native tooltip
    expect(gridTab.hasAttribute('title')).toBe(false);

    fireEvent.click(gridTab);

    expect(handleChange).toHaveBeenCalledWith('grid');
  });
});
