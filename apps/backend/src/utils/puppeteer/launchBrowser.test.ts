import { afterEach, describe, expect, it, mock } from 'bun:test';
import { EventEmitter } from 'node:events';
import type { Browser } from 'puppeteer';

const launchSpy = mock(async (): Promise<Browser> => createFakeBrowser());

mock.module('puppeteer', () => ({ default: { launch: launchSpy } }));

const { launchBrowser } = await import('./launchBrowser');

/** Browser stand-in: only its `disconnected` event matters here. */
const createFakeBrowser = (): Browser =>
  new EventEmitter() as unknown as Browser;

const closeBrowser = (browser: Browser): void => {
  (browser as unknown as EventEmitter).emit('disconnected');
};

afterEach(() => {
  launchSpy.mockReset();
});

describe('launchBrowser', () => {
  it('opens two browsers at once and makes the next one wait', async () => {
    launchSpy.mockImplementation(async () => createFakeBrowser());

    const firstBrowser = await launchBrowser();
    const secondBrowser = await launchBrowser();
    const thirdLaunch = launchBrowser();
    await Bun.sleep(0);

    expect(launchSpy).toHaveBeenCalledTimes(2);

    closeBrowser(firstBrowser);
    const thirdBrowser = await thirdLaunch;

    expect(launchSpy).toHaveBeenCalledTimes(3);

    closeBrowser(secondBrowser);
    closeBrowser(thirdBrowser);
  });

  it('frees the slot of a browser that fails to start', async () => {
    launchSpy.mockImplementation(async () => {
      throw new Error('no browser');
    });

    for (let index = 0; index < 3; index += 1) {
      await expect(launchBrowser()).rejects.toThrow('no browser');
    }
  });

  it('refuses a launch when too many are waiting', async () => {
    launchSpy.mockImplementation(async () => createFakeBrowser());

    const openBrowsers = [await launchBrowser(), await launchBrowser()];
    const waitingLaunches = Array.from({ length: 20 }, () => launchBrowser());

    await expect(launchBrowser()).rejects.toThrow('Too many scans');

    for (const browser of openBrowsers) closeBrowser(browser);
    for (const launch of waitingLaunches) closeBrowser(await launch);
  });
});
