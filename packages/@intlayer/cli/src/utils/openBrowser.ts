import { exec } from 'node:child_process';
import { platform } from 'node:os';

/**
 * Shell command opening `url` in the default browser.
 *
 * On Windows `start` reads its first quoted argument as the window title, so
 * an empty title comes first or the URL would only open a console window.
 */
export const getOpenBrowserCommand = (
  url: string,
  osPlatform: NodeJS.Platform = platform()
): string => {
  if (osPlatform === 'darwin') return `open "${url}"`;
  if (osPlatform === 'win32') return `start "" "${url}"`;

  return `xdg-open "${url}"`;
};

/** Opens `url` in the default browser, logging when it fails. */
export const openBrowser = (url: string): void => {
  exec(getOpenBrowserCommand(url), (error) => {
    if (error) {
      console.error(`Failed to open browser: ${error.message}`);
    }
  });
};
