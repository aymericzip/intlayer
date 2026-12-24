// @vitest-environment jsdom
import { expect, it, onTestFinished } from 'bun:test';
import { fireEvent } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  COLLAPSED_LOCALE_COUNT,
  LocaleCompletionList,
} from './LocaleCompletionList';

const LOCALES = ['en', 'fr', 'ru', 'ja', 'ko', 'zh', 'es', 'de'] as const;

const renderList = (localeCount: number) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  const localeInsights = LOCALES.slice(0, localeCount).map(
    (locale, localeIndex) => ({
      locale,
      isDefault: localeIndex === 0,
      totalKeys: 0,
      translatedKeys: 0,
      missingKeys: 0,
      completionRate: 0,
    })
  );
  flushSync(() =>
    root.render(<LocaleCompletionList localeInsights={localeInsights} />)
  );

  return container;
};

it('folds the locales after the sixth behind a button', () => {
  const container = renderList(LOCALES.length);
  const toggle = container.querySelector('button[aria-expanded]')!;
  const [visibleList, foldedList] = container.querySelectorAll('ul');

  expect(visibleList?.children).toHaveLength(COLLAPSED_LOCALE_COUNT);
  expect(foldedList?.children).toHaveLength(2);
  expect(foldedList?.hasAttribute('inert')).toBe(true);

  flushSync(() => fireEvent.click(toggle));
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(foldedList?.hasAttribute('inert')).toBe(false);
});

it('unfolds when a locale receives the focus, and folds again', () => {
  const container = renderList(LOCALES.length);
  const toggle = container.querySelector('button[aria-expanded]')!;

  flushSync(() => container.querySelector('li')?.focus());
  expect(toggle.getAttribute('aria-expanded')).toBe('true');

  flushSync(() => fireEvent.click(toggle));
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
});

it('has no button up to six locales', () => {
  const container = renderList(COLLAPSED_LOCALE_COUNT);

  expect(container.querySelector('button')).toBeNull();
  expect(container.querySelector('[tabindex]')).toBeNull();
});
