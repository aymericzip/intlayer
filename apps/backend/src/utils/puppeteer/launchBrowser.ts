import { getPublicNetworkProxyUrl } from '@utils/publicNetworkProxy';
import puppeteer, { type Browser, type LaunchOptions } from 'puppeteer';

const defaultArgs = [
  '--headless',
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
  '--no-zygote',
  '--disable-software-rasterizer',
  '--disable-crash-reporter',
  '--no-first-run',
  '--disable-features=Translate,BackForwardCache',
  // Chrome skips the proxy for localhost and WebRTC unless told otherwise
  '--proxy-bypass-list=<-loopback>',
  '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
];

/** Browsers open at once in this process, whatever asked for them. */
const MAX_OPEN_BROWSERS = 2;

/** Launches waiting for a slot; beyond this, new ones are refused. */
const MAX_WAITING_LAUNCHES = 20;

let openBrowserCount = 0;
const waitingLaunches: (() => void)[] = [];

/** Resolves once a browser may open, or throws when too many are waiting. */
const acquireBrowserSlot = async (): Promise<void> => {
  if (openBrowserCount < MAX_OPEN_BROWSERS) {
    openBrowserCount += 1;
    return;
  }

  if (waitingLaunches.length >= MAX_WAITING_LAUNCHES) {
    throw new Error('Too many scans are running. Try again in a few minutes.');
  }

  await new Promise<void>((resolve) => {
    waitingLaunches.push(resolve);
  });
};

/** Hands the slot to the next waiting launch, or frees it. */
const releaseBrowserSlot = (): void => {
  const startNextLaunch = waitingLaunches.shift();

  if (startNextLaunch) {
    startNextLaunch();
  } else {
    openBrowserCount -= 1;
  }
};

/**
 * Opens a headless browser, waiting while too many are already open. The slot
 * is freed once the browser closes or crashes. Its traffic goes through the
 * proxy that refuses non-public addresses.
 */
export const launchBrowser = async (
  overrides?: LaunchOptions
): Promise<Browser> => {
  await acquireBrowserSlot();

  try {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      args: [
        ...defaultArgs,
        `--proxy-server=${await getPublicNetworkProxyUrl()}`,
      ],
      pipe: false,
      dumpio: false,
      ...overrides,
    });
    browser.once('disconnected', releaseBrowserSlot);

    return browser;
  } catch (error) {
    releaseBrowserSlot();
    throw error;
  }
};
