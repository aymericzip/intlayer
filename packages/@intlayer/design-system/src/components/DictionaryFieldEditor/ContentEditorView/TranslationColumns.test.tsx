import { afterEach, describe, expect, it, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { TranslationColumns } from './TranslationColumns';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    fullWidth: { value: 'Full width' },
    exitFullWidth: { value: 'Exit full width' },
    resizeColumn: { value: 'Resize' },
  }),
  useLocale: () => ({ locale: 'en' }),
}));

afterEach(cleanup);

const Harness = () => {
  const [expandedLocale, setExpandedLocale] = useState<string>();

  return (
    <TranslationColumns
      locales={['en', 'fr', 'es']}
      renderLocale={(locale) => <input aria-label={locale} />}
      expandedLocale={expandedLocale}
      onExpandedLocaleChange={setExpandedLocale}
    />
  );
};

const getIsHidden = (locale: string) =>
  screen.getByLabelText(locale).closest('.hidden') !== null;

describe('TranslationColumns', () => {
  it('separates the locales with resize handles', () => {
    render(<Harness />);

    expect(screen.getAllByRole('slider')).toHaveLength(2);
    expect(['en', 'fr', 'es'].map(getIsHidden)).toEqual([false, false, false]);
  });

  it('expands one locale and keeps the edits of the others', () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText('en'), { target: { value: 'Hi' } });

    fireEvent.click(
      screen.getByRole('button', { name: 'Full width (French)' })
    );
    expect(['en', 'fr', 'es'].map(getIsHidden)).toEqual([true, false, true]);

    fireEvent.click(
      screen.getByRole('button', { name: 'Exit full width (French)' })
    );
    expect(['en', 'fr', 'es'].map(getIsHidden)).toEqual([false, false, false]);
    expect(screen.getByLabelText<HTMLInputElement>('en').value).toBe('Hi');
  });
});
