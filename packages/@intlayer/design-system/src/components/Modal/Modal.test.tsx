import { afterEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { Modal } from './Modal';

// The real packages load the config and dictionaries (and esbuild) at import
vi.mock('intlayer', () => ({
  defaultLocale: 'en',
  locales: ['en'],
  getLocaleName: (locale: string) => locale,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    close: { value: 'Close' },
    cancel: Object.assign(['Cancel'], { value: 'Cancel' }),
  }),
}));

/** Scroll area of the modal: the parent of the padded content. */
const getScrollArea = () =>
  screen.getByText('content').parentElement?.parentElement as HTMLElement;

afterEach(cleanup);

describe('Modal', () => {
  test('fades the vertical edges of a scrollable modal', async () => {
    render(
      <Modal isOpen isScrollable padding="md">
        <p>content</p>
      </Modal>
    );

    const scrollArea = getScrollArea();

    expect(scrollArea.className).toContain('overflow-auto');
    await waitFor(() =>
      expect(scrollArea.style.getPropertyValue('--scroll-fade-direction')).toBe(
        'to bottom'
      )
    );
  });

  test('fades the horizontal edges when only the x axis scrolls', async () => {
    render(
      <Modal isOpen isScrollable="x">
        <p>content</p>
      </Modal>
    );

    await waitFor(() =>
      expect(
        getScrollArea().style.getPropertyValue('--scroll-fade-direction')
      ).toBe('to right')
    );
  });

  test('does not mask a modal that does not scroll', () => {
    render(
      <Modal isOpen>
        <p>content</p>
      </Modal>
    );

    const scrollArea = getScrollArea();

    expect(scrollArea.className).toContain('overflow-visible');
    expect(scrollArea.style.getPropertyValue('--scroll-fade-direction')).toBe(
      ''
    );
  });
});
