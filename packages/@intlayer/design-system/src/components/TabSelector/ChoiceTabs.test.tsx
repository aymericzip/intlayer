import { describe, expect, it, mock } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { ChoiceTabs } from './ChoiceTabs';

const CHOICES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
] as const;

describe('ChoiceTabs', () => {
  it('marks the selected choice and reports the clicked one', () => {
    const onSelect = mock();
    render(
      <ChoiceTabs
        label="Languages"
        choices={CHOICES}
        selected="en"
        onSelect={onSelect}
      />
    );

    const [english, french] = screen.getAllByRole('tab');
    expect(english.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(french);
    expect(onSelect).toHaveBeenCalledWith('fr');
  });

  it('ignores the clicks when disabled', () => {
    const onSelect = mock();
    render(
      <ChoiceTabs
        label="Languages"
        choices={CHOICES}
        selected="en"
        onSelect={onSelect}
        isDisabled
      />
    );

    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('stays reachable with the keyboard without a selected choice', () => {
    render(
      <ChoiceTabs label="Languages" choices={CHOICES} onSelect={mock()} />
    );

    expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([
      0, -1,
    ]);
  });

  it('fills the width above a base line when asked', () => {
    render(
      <ChoiceTabs
        label="Languages"
        choices={CHOICES}
        selected="en"
        onSelect={mock()}
        isFullWidth
      />
    );

    expect(screen.getByRole('tablist').className).toContain('min-w-full');
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab.className).toContain('flex-1');
    }
  });
});
