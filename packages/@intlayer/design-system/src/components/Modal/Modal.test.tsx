import { afterEach, describe, expect, test, vi } from 'bun:test';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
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
    // jsdom never reports a layout, so the measurement comes from a scroll
    getScrollArea().dispatchEvent(new Event('scroll'));

    await waitFor(() =>
      expect(scrollArea.style.getPropertyValue('--scroll-fade-end')).toBe('0px')
    );
  });

  test('fades the horizontal edges when only the x axis scrolls', async () => {
    render(
      <Modal isOpen isScrollable="x">
        <p>content</p>
      </Modal>
    );

    // jsdom never reports a layout, so the measurement comes from a scroll
    getScrollArea().dispatchEvent(new Event('scroll'));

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

  test('keeps its content until the exit animation ends', async () => {
    const { rerender } = render(
      <Modal isOpen title="First title">
        <p>content</p>
      </Modal>
    );

    rerender(
      <Modal isOpen={false} title="Next title">
        {null}
      </Modal>
    );

    expect(screen.queryByText('content')).not.toBeNull();
    expect(screen.queryByText('First title')).not.toBeNull();

    await waitFor(() => expect(screen.queryByText('content')).toBeNull());
    expect(screen.queryByText('Next title')).not.toBeNull();
  });

  test('is inert once closed', async () => {
    const { rerender } = render(
      <Modal isOpen aria-label="dialog">
        <p>content</p>
      </Modal>
    );
    const overlay = screen.getByRole('dialog').parentElement;

    expect(overlay?.hasAttribute('inert')).toBe(false);

    rerender(
      <Modal isOpen={false} aria-label="dialog">
        <p>content</p>
      </Modal>
    );
    expect(overlay?.hasAttribute('inert')).toBe(true);

    // Lets the pending updates settle
    await act(async () => {});
  });
});
