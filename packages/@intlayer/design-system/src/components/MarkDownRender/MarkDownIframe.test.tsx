import { describe, expect, it, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { MarkDownIframe } from './MarkDownIframe';

vi.mock('@intlayer/core/localization', () => ({
  getLocalizedUrl: (url: string) => url,
}));

vi.mock('react-intlayer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-intlayer')>()),
  useIntlayer: () => ({
    closeLabel: { value: 'Close' },
    enlargeLabel: { value: 'Enlarge' },
  }),
}));

describe('MarkDownIframe', () => {
  it('loads YouTube on play and keeps the linked chapter and player permissions', () => {
    const title = 'L’i18n de T3 Code';
    const { container, rerender } = render(
      <MarkDownIframe
        title={title}
        youtubePoster="/assets/t3-code-preview.webp"
        src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864"
      />
    );

    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      '/assets/t3-code-preview.webp'
    );
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      'https://www.youtube.com/watch?v=F47ebkFwBKE&t=864s'
    );

    fireEvent.click(screen.getByRole('button', { name: title }));

    const player = screen.getByTitle<HTMLIFrameElement>(title);
    expect(player.src).toBe(
      'https://www.youtube.com/embed/F47ebkFwBKE?start=864&autoplay=1'
    );
    expect(player.getAttribute('referrerpolicy')).toBe(
      'strict-origin-when-cross-origin'
    );
    expect(player.getAttribute('allow')).toContain('autoplay');
    expect(player.hasAttribute('allowfullscreen')).toBe(true);

    rerender(
      <MarkDownIframe title={title} src="https://youtu.be/e_PPG7PTqGU" />
    );
    expect(container.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('button', { name: title })).toBeDefined();
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      'https://i.ytimg.com/vi/e_PPG7PTqGU/hqdefault.jpg'
    );
  });

  it('loads other embeds without requiring a play action', () => {
    const src = 'https://example.com/demo';
    render(<MarkDownIframe title="Demo" src={src} />);

    const frame = screen.getByTitle<HTMLIFrameElement>('Demo');
    expect(frame.src).toBe(src);
    expect(frame.getAttribute('loading')).toBe('lazy');
  });

  it('enlarges the same frame instead of loading a second one', () => {
    render(<MarkDownIframe title="Demo" src="https://example.com/demo" />);
    const frame = screen.getByTitle('Demo');

    fireEvent.click(screen.getByRole('button', { name: 'Enlarge' }));
    expect(screen.getByRole('dialog', { name: 'Demo' }).contains(frame)).toBe(
      true
    );
    expect(document.querySelectorAll('iframe')).toHaveLength(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTitle('Demo')).toBe(frame);
  });
});
