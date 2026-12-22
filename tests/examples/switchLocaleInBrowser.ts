import type { LocaleSwitch } from './exampleApps.ts';
import { normalizeText } from './readPageText.ts';

const EXPECTATION_TIMEOUT_MILLISECONDS = 20_000;
const POLL_INTERVAL_MILLISECONDS = 300;

/** Text of the page once rendered, empty while it is loading. */
const PAGE_TEXT_SCRIPT = "document.body?.innerText ?? ''";

/** The system WebKit on macOS, an installed Chrome elsewhere. */
const BROWSER_BACKEND: Bun.WebView.Backend =
  process.platform === 'darwin'
    ? 'webkit'
    : // Never attach to a Chrome the developer has open
      { type: 'chrome', url: false, argv: ['--no-sandbox'] };

/**
 * Script that makes one step towards the locale: it picks the option when it
 * is on the page, else opens the menu that holds it.
 */
const getSwitchScript = (localeSwitch: LocaleSwitch): string =>
  'select' in localeSwitch
    ? `(() => {
        const select = document.querySelector(${JSON.stringify(localeSwitch.select)});
        if (!select) return;
        select.value = ${JSON.stringify(localeSwitch.value)};
        select.dispatchEvent(new Event('change', { bubbles: true }));
      })()`
    : `(() => {
        const isVisible = (element) => element?.getClientRects().length > 0;
        const option = document.querySelector(${JSON.stringify(localeSwitch.option)});
        const menu = document.querySelector(${JSON.stringify(localeSwitch.menu ?? null)});
        if (isVisible(option)) option.click();
        else menu?.click();
      })()`;

type BrowserScenario = {
  url: string;
  /** Text the page shows first. */
  initialText: string;
  /** Text the page shows once the locale changed. */
  switchedText: string;
  localeSwitch: LocaleSwitch;
};

/**
 * Opens a page, waits for its text, changes the locale with the switcher of
 * the app, and waits for the translated text. Throws when a text never shows.
 */
export const switchLocaleInBrowser = async ({
  url,
  initialText,
  switchedText,
  localeSwitch,
}: BrowserScenario): Promise<void> => {
  const consoleErrors: string[] = [];
  await using view = new Bun.WebView({
    width: 1280,
    height: 900,
    backend: BROWSER_BACKEND,
    console: (type, ...details) => {
      if (type === 'error') consoleErrors.push(details.map(String).join(' '));
    },
  });

  const waitForText = async (
    expectedText: string,
    beforeEachRead?: () => Promise<unknown>
  ): Promise<void> => {
    const deadline = Date.now() + EXPECTATION_TIMEOUT_MILLISECONDS;
    let pageText = '';

    while (Date.now() < deadline) {
      try {
        pageText = normalizeText(await view.evaluate<string>(PAGE_TEXT_SCRIPT));
        if (pageText.includes(expectedText)) return;
        // Repeated: a click made before the page hydrates has no effect
        await beforeEachRead?.();
      } catch {
        // The page is navigating
      }
      await Bun.sleep(POLL_INTERVAL_MILLISECONDS);
    }

    throw new Error(
      [
        `The page ${url} never showed "${expectedText}".`,
        `Text: ${pageText.slice(0, 600) || '(empty)'}`,
        `Console errors: ${consoleErrors.join('\n') || '(none)'}`,
      ].join('\n')
    );
  };

  await view.navigate(url);
  await waitForText(initialText);
  await waitForText(switchedText, () =>
    view.evaluate(getSwitchScript(localeSwitch))
  );
};
