import { describe, expect, it } from 'bun:test';
import { getOpenBrowserCommand } from './openBrowser';

describe('getOpenBrowserCommand', () => {
  const url = 'https://studio.intlayer.org/auth?a=1&b=2';

  it('passes an empty window title to `start` on Windows', () => {
    expect(getOpenBrowserCommand(url, 'win32')).toBe(`start "" "${url}"`);
  });

  it('uses `open` on macOS', () => {
    expect(getOpenBrowserCommand(url, 'darwin')).toBe(`open "${url}"`);
  });

  it('uses `xdg-open` on Linux', () => {
    expect(getOpenBrowserCommand(url, 'linux')).toBe(`xdg-open "${url}"`);
  });
});
