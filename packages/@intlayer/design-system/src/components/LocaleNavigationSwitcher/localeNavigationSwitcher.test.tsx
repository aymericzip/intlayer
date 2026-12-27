import { describe, expect, test, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps, FC } from 'react';
import { LocaleNavigationSwitcher } from './LocaleNavigationSwitcher';

const TestLink: FC<
  ComponentProps<ComponentProps<typeof LocaleNavigationSwitcher>['Link']>
> = ({ id, label, className, children }) => (
  <a id={id} href="/" aria-label={label} className={className}>
    {children}
  </a>
);

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    switchTo: ({ locale }: { locale: string }) => ({ value: locale }),
    searchInput: {
      ariaLabel: { value: 'Search' },
      placeholder: { value: 'Search' },
    },
    localeSwitcherLabel: { value: 'Language' },
    languageListLabel: { value: 'Languages' },
    defaultLocaleName: { value: 'Default' },
  }),
  useLocale: () => ({
    locale: 'fr',
    availableLocales: ['en', 'fr', 'es'],
    setLocale: () => {},
  }),
}));

describe('LocaleNavigationSwitcher', () => {
  test('moves the indicator to the pointed locale, then back', () => {
    render(<LocaleNavigationSwitcher Link={TestLink} pathname="/" />);
    const list = screen.getByRole('list', { hidden: true });
    const items = [...list.querySelectorAll('li[data-indicator]')];
    const getIndicatedIndexes = () =>
      items.flatMap((item, index) =>
        item.getAttribute('data-indicator') === 'true' ? [index] : []
      );

    expect(getIndicatedIndexes()).toEqual([1]);

    fireEvent.mouseEnter(items[2]!);
    expect(getIndicatedIndexes()).toEqual([2]);

    fireEvent.mouseLeave(list);
    expect(getIndicatedIndexes()).toEqual([1]);
  });
});
