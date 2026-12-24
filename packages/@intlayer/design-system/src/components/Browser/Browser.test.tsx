import { describe, expect, test, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';

/** Content whose every key reads as its own name. */
vi.mock('react-intlayer', () => ({
  useIntlayer: () =>
    new Proxy(
      {},
      {
        get: (_target, key) =>
          Object.assign([String(key)], { value: String(key) }),
      }
    ),
  useLocale: () => ({ locale: 'en' }),
}));

import { Browser } from './Browser';

const APPLICATION_URL = 'https://app.example.com';

/** Renders the browser and counts the loads requested on its frame. */
const renderBrowser = () => {
  const { container, rerender } = render(
    <Browser initialUrl={APPLICATION_URL} />
  );
  const iframe = container.querySelector('iframe') as HTMLIFrameElement;
  const loads: string[] = [];
  let source = iframe.src;

  // A cross-origin frame: its location cannot be read
  Object.defineProperty(iframe, 'contentWindow', { get: () => null });
  Object.defineProperty(iframe, 'src', {
    get: () => source,
    set: (url: string) => {
      source = new URL(url).href;
      loads.push(source);
    },
  });

  return {
    loads,
    update: (path: string, framePath?: string) =>
      rerender(
        <Browser
          initialUrl={APPLICATION_URL}
          path={path}
          framePath={framePath}
        />
      ),
  };
};

describe('Browser', () => {
  test('does not reload the frame for the path it reports', () => {
    const { loads, update } = renderBrowser();

    update('/', '/');
    update('/about', '/about');

    expect(loads).toEqual([]);
  });

  test('loads a path requested from outside the frame', () => {
    const { loads, update } = renderBrowser();

    update('/', '/');
    update('/pricing', '/');

    expect(loads).toEqual([`${APPLICATION_URL}/pricing`]);
  });

  test('goes back to a page the frame left on its own', () => {
    const { loads, update } = renderBrowser();

    update('/', '/');
    update('/about', '/about');
    fireEvent.click(screen.getAllByRole('button')[0] as HTMLElement);

    expect(loads).toEqual([`${APPLICATION_URL}/`]);
  });
});
