import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render } from '@testing-library/react';
import { TabSelector } from './TabSelector';

const TABS = ['en', 'fr', 'es'].map((locale) => (
  <button key={locale} type="button">
    {locale}
  </button>
));

describe('TabSelector', () => {
  test('moves the focus with the arrow keys, without selecting', () => {
    const handleTabClick = mock();
    const { getByRole } = render(
      <TabSelector
        aria-label="Language"
        tabs={TABS}
        selectedChoice="en"
        onTabClick={handleTabClick}
      />
    );
    const englishTab = getByRole('tab', { name: 'en' });

    englishTab.focus();
    fireEvent.keyDown(englishTab, { key: 'ArrowLeft' });

    expect(getByRole('tablist', { name: 'Language' })).toBeDefined();
    expect(document.activeElement).toBe(getByRole('tab', { name: 'es' }));
    expect(handleTabClick).not.toHaveBeenCalled();
  });

  test('selects the clicked tab', () => {
    const handleTabClick = mock();
    const { getByRole } = render(
      <TabSelector
        tabs={TABS}
        selectedChoice="en"
        onTabClick={handleTabClick}
      />
    );

    fireEvent.click(getByRole('tab', { name: 'fr' }));

    expect(handleTabClick).toHaveBeenCalledWith('fr');
  });
});
