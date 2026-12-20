import { ALL_LOCALES } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import {
  fetchPublicHttpUrl,
  isPublicHttpUrl,
  UnsafeUrlError,
} from '@utils/isPublicUrl';
import { guardPageRequests } from '@utils/puppeteer/guardPageRequests';
import { launchBrowser } from '@utils/puppeteer/launchBrowser';
import type { ShowcaseScanDetails } from '@/types/showcaseProject.types';

export interface ShowcaseScannedInfo {
  /** Whether the intlayer bundle was detected in the page */
  hasIntlayer: boolean;
  /** Version of the core `intlayer` package if detectable from the bundle */
  intlayerVersion?: string;
  /** All detected intlayer-related packages and their versions (from bundle markers) */
  packageDetails: Record<string, string>;
  /** List of detected intlayer package names */
  libsUsed: string[];
  scanDetails: ShowcaseScanDetails;
  /** JPEG screenshot buffer taken on the same page load. Undefined if scan fails. */
  screenshotBuffer?: Buffer;
  /** Page title extracted from og:title or <title> */
  metaTitle?: string;
  /** Short description extracted from og:description or meta description */
  metaDescription?: string;
}

/**
 * Regex that matches any intlayer package name and its version from a minified bundle.
 */
const INTLAYER_BUNDLE_PKG_REGEX =
  /name\s*:\s*['"]([^'"]*intlayer[^'"]*)['"]\s*,\s*version\s*:\s*['"]([^'"]+)['"]/gi;

/**
 * The distinct bundle marker emitted by intlayer:
 *   { name: 'Intlayer', version: '...', doc: 'https://intlayer.org/docs' }
 * Matches the exact property order from buildConfigurationFields.ts.
 */
const INTLAYER_BUNDLE_MARKER =
  /name\s*:\s*['"]Intlayer['"]\s*,\s*version\s*:\s*['"][^'"]+['"]\s*,\s*doc\s*:\s*[`'"]https:\/\/intlayer\.org\/docs[`'"]/i;

/**
 * Matches any assignment to window.intlayer in a bundle.
 * e.g. window.intlayer={enabled:!0} or window["intlayer"]={enabled:true}
 */
const WINDOW_INTLAYER_PATTERN =
  /window\s*(?:\.\s*intlayer|\[['"]intlayer['"]\])\s*=/;

/** Extract all intlayer packages from a script text blob. */
export const extractPackagesFromScript = (
  content: string
): Record<string, string> => {
  const result: Record<string, string> = {};
  const regex = new RegExp(INTLAYER_BUNDLE_PKG_REGEX.source, 'gi');
  for (const match of content.matchAll(regex)) {
    const name = match[1];
    const version = match[2].replace(/^[^0-9]*/, '') || match[2];
    result[name] = version;
  }
  return result;
};

const MAX_EXTERNAL_SCRIPTS = 50;
const MAX_SCRIPT_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Opens a single browser session, scans the page for Intlayer usage,
 * takes a screenshot, then closes the browser.
 * Combining both operations avoids launching Puppeteer twice.
 */
export const scanShowcaseProject = async (
  url: string
): Promise<ShowcaseScannedInfo> => {
  logger.info(`[scanShowcaseProject] Scanning ${url}...`);

  // The URL is user-submitted: never scan the backend's own network
  if (!(await isPublicHttpUrl(url))) throw new UnsafeUrlError(url);

  const browser = await launchBrowser({ pipe: false, dumpio: false });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await guardPageRequests(page);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('body', { timeout: 10000 });
    await page
      .waitForNetworkIdle({ idleTime: 1000, timeout: 10000 })
      .catch(() => {
        /* ok if the page never fully idles (SPAs, analytics, etc.) */
      });

    const allLocales = Object.values(ALL_LOCALES);

    // Page-level details (DOM evaluation)
    const pageDetails = await page.evaluate((locales) => {
      const html = document.documentElement;
      const lang = html.getAttribute('lang') || '';
      const dir = html.getAttribute('dir') || 'ltr';

      const hreflangs = Array.from(
        document.querySelectorAll('link[rel="alternate"][hreflang]')
      ).map((link) => link.getAttribute('hreflang') || '');

      const canonical =
        document.querySelector('link[rel="canonical"]')?.getAttribute('href') ||
        '';

      const links = Array.from(document.querySelectorAll('a[href]')).map(
        (a) => a.getAttribute('href') || ''
      );

      const localizedPrefixes = locales.map((el) => `/${el}`);
      const internalLinks = links.filter(
        (href) =>
          href.startsWith('/') || href.startsWith(window.location.origin)
      );
      const localizedLinks = internalLinks.filter((href) =>
        localizedPrefixes.some(
          (prefix) => href.startsWith(`${prefix}/`) || href === prefix
        )
      );
      const hasLocalizedLinks = localizedLinks.length > 0;
      const allAnchorsLocalized =
        internalLinks.length > 0 &&
        localizedLinks.length === internalLinks.length;

      const inlineScripts = Array.from(
        document.querySelectorAll('script:not([src])')
      )
        .map((script) => script.textContent || '')
        .filter(Boolean);

      const externalScriptUrls = Array.from(
        document.querySelectorAll('script[src]')
      )
        .map((script) => (script as HTMLScriptElement).src)
        .filter(Boolean);

      const resourceScripts = (
        performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      )
        .filter(
          (resource) =>
            resource.initiatorType === 'script' ||
            resource.name.match(/\.(js|mjs|cjs)(\?[^"'\s]*)?$/i)
        )
        .map((resource) => resource.name);

      const allScriptUrls = Array.from(
        new Set([...externalScriptUrls, ...resourceScripts])
      );

      // Meta tag extraction
      const metaTitle =
        document
          .querySelector('meta[property="og:title"]')
          ?.getAttribute('content') ||
        document.title ||
        '';
      const metaDescription =
        document
          .querySelector('meta[property="og:description"]')
          ?.getAttribute('content') ||
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content') ||
        '';

      const hasWindowIntlayer = Boolean((window as any).intlayer);

      return {
        lang,
        dir,
        hreflangs,
        canonical,
        hasLocalizedLinks,
        allAnchorsLocalized,
        inlineScripts,
        externalScriptUrls: allScriptUrls,
        metaTitle,
        metaDescription,
        hasWindowIntlayer,
      };
    }, allLocales);

    // Delaying screenshot until we verify the package presence

    // robots.txt
    let robotsAccessible = false;
    try {
      const robotsRes = await fetchPublicHttpUrl(new URL('/robots.txt', url));
      robotsAccessible = robotsRes.ok;
    } catch {}

    // sitemap.xml
    let sitemapDiscoverable = false;
    let sitemapUrlCount = 0;
    try {
      const sitemapRes = await fetchPublicHttpUrl(new URL('/sitemap.xml', url));

      if (sitemapRes.ok) {
        sitemapDiscoverable = true;
        const text = await sitemapRes.text();
        sitemapUrlCount = (text.match(/<loc>/g) || []).length;
      }
    } catch {}

    // ── Intlayer detection ────────────────────────────────────────────────────
    const packageDetails: Record<string, string> = {};
    let markerFoundInExternalScript = false;

    // Primary: window.intlayer is set — no need to scan bundles
    if (pageDetails.hasWindowIntlayer) {
      // Extract version details from inline scripts while we're here
      for (const script of pageDetails.inlineScripts) {
        Object.assign(packageDetails, extractPackagesFromScript(script));
      }
    } else {
      // Fallback: scan inline scripts
      for (const script of pageDetails.inlineScripts) {
        Object.assign(packageDetails, extractPackagesFromScript(script));
        if (
          !markerFoundInExternalScript &&
          (INTLAYER_BUNDLE_MARKER.test(script) ||
            WINDOW_INTLAYER_PATTERN.test(script))
        ) {
          markerFoundInExternalScript = true;
        }
      }

      // Fallback: fetch and scan external bundles
      if (
        !markerFoundInExternalScript &&
        !Object.keys(packageDetails).some((key) => key.includes('intlayer'))
      ) {
        const scriptUrls = pageDetails.externalScriptUrls.slice(
          0,
          MAX_EXTERNAL_SCRIPTS
        );

        await Promise.allSettled(
          scriptUrls.map(async (src) => {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 5000);

              const res = await fetchPublicHttpUrl(src, {
                signal: controller.signal,
              }).finally(() => clearTimeout(timeoutId));

              if (!res.ok) return;
              const contentLength = Number(
                res.headers.get('content-length') || 0
              );
              if (contentLength > MAX_SCRIPT_BYTES) return;

              const text = await res.text();
              if (text.length > MAX_SCRIPT_BYTES) return;

              if (
                INTLAYER_BUNDLE_MARKER.test(text) ||
                WINDOW_INTLAYER_PATTERN.test(text)
              ) {
                markerFoundInExternalScript = true;
                Object.assign(packageDetails, extractPackagesFromScript(text));
              } else if (text.includes('intlayer')) {
                Object.assign(packageDetails, extractPackagesFromScript(text));
              }
            } catch {}
          })
        );
      }
    }

    const hasIntlayer =
      pageDetails.hasWindowIntlayer ||
      Object.keys(packageDetails).some(
        (key) =>
          key.toLowerCase().includes('intlayer') &&
          !key.toLowerCase().includes('@intlayer')
      ) ||
      markerFoundInExternalScript;

    const libsUsed = Object.keys(packageDetails);
    const intlayerVersion = packageDetails.intlayer;

    // SEO score
    let score = 0;
    if (pageDetails.lang) score += 10;
    if (pageDetails.canonical) score += 10;
    if (pageDetails.hreflangs.length > 0) score += 20;
    if (pageDetails.hreflangs.includes('x-default')) score += 10;
    if (robotsAccessible) score += 10;
    if (sitemapDiscoverable) score += 10;
    if (pageDetails.hasLocalizedLinks) score += 20;
    if (pageDetails.allAnchorsLocalized) score += 10;

    let screenshotBuffer: Buffer | undefined;

    if (hasIntlayer) {
      // Screenshot (same page, no extra navigation)
      logger.info(`[scanShowcaseProject] Taking screenshot of ${url}...`);
      screenshotBuffer = (await page.screenshot({
        type: 'jpeg',
        quality: 30,
      })) as Buffer;
    }

    await page.close();

    return {
      hasIntlayer,
      intlayerVersion,
      packageDetails,
      libsUsed,
      screenshotBuffer,
      metaTitle: pageDetails.metaTitle,
      metaDescription: pageDetails.metaDescription,
      scanDetails: {
        score,
        langTag: pageDetails.lang,
        htmlDir: pageDetails.dir,
        hreflangs: pageDetails.hreflangs,
        hasXDefault: pageDetails.hreflangs.includes('x-default'),
        hasCanonical: !!pageDetails.canonical,
        hasLocalizedLinks: pageDetails.hasLocalizedLinks,
        allAnchorsLocalized: pageDetails.allAnchorsLocalized,
        robotsTxt: {
          accessible: robotsAccessible,
          disallowWithoutLocaleAlternates: robotsAccessible,
        },
        sitemapXml: {
          urlsDiscoveredCount: sitemapUrlCount,
          alternatesPresent: sitemapUrlCount > 0,
          xDefaultPresent: sitemapDiscoverable,
        },
      },
    };
  } finally {
    await browser.close().catch(() => {});
  }
};
