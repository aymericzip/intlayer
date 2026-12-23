import type { AnyWebMCPTool } from '@intlayer/design-system/hooks';
import type {
  ScanCheckResult,
  ScanOptions,
  ScanResult,
} from '@intlayer/design-system/scan-report';
import type { ZodMiniType } from 'zod/mini';

type ScanWebsiteInput = { url: string; refresh?: boolean };

type UseScannerWebMCPToolsOptions = {
  /** Validates and normalizes a URL the way the form does. */
  urlSchema: ZodMiniType<{ url: string }>;
  /** Runs a scan and resolves with its result, or `null` if it failed. */
  scan: (url: string, options?: ScanOptions) => Promise<ScanResult | null>;
  /** Result on screen, from a previous visit too. */
  result: ScanResult | null;
  isScanning: boolean;
};

/** A scan result in the shape an agent can reason about. */
const describeResult = ({ url, score, site, checks, cachedAt }: ScanResult) => {
  const results = Object.entries(checks);
  const countByStatus = (status: ScanCheckResult['status']) =>
    results.filter(([, check]) => check?.status === status).length;

  return {
    url,
    score,
    cachedAt,
    site: site && {
      title: site.title,
      description: site.description,
      defaultLocale: site.defaultLocale,
      discoveredLocales: site.discoveredLocales,
      discoveredUrls: site.discoveredUrls,
      routing: site.routing,
      technologies: site.technologies,
    },
    summary: {
      total: results.length,
      success: countByStatus('success'),
      warning: countByStatus('warning'),
      error: countByStatus('error'),
    },
    checks: results.map(([check, checkResult]) => ({
      check,
      status: checkResult?.status,
      details: checkResult?.data,
    })),
  };
};

/**
 * WebMCP tools of the i18n SEO scanner page: one that audits a website and
 * returns the report, one that reads the report already on screen.
 */
export const useScannerWebMCPTools = ({
  urlSchema,
  scan,
  result,
  isScanning,
}: UseScannerWebMCPToolsOptions): AnyWebMCPTool[] => {
  const scanWebsite: AnyWebMCPTool = {
    name: 'createWebsiteI18nScan',
    description:
      'Audit the internationalization and SEO of a public website with the scanner on this page: locales, hreflang, html lang / dir, canonical, localized links, sitemap and robots. Returns a score out of 100 and every check with its status and details. Takes up to a minute; the report also appears on the page. A URL audited less than an hour ago is returned from cache (`cachedAt` is set); pass `refresh: true` to run a new audit.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description:
            'Public URL of the page to audit, for example `https://example.com`.',
        },
        refresh: {
          type: 'boolean',
          description:
            'Run a new audit instead of returning a result cached less than an hour ago.',
        },
      },
      required: ['url'],
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: false,
      untrustedContentHint: true,
      openWorldHint: true,
    },
    execute: async ({ url, refresh }: ScanWebsiteInput) => {
      const parsed = urlSchema.safeParse({ url });

      if (!parsed.success) {
        return `Invalid URL: ${parsed.error.issues[0]?.message ?? url}`;
      }

      if (isScanning) {
        return 'A scan is already running on this page; wait for it to finish.';
      }

      const scanned = await scan(parsed.data.url, { refresh });

      return scanned
        ? describeResult(scanned)
        : `The scan of ${parsed.data.url} produced no result; the site may be unreachable.`;
    },
  };

  const getScanResults: AnyWebMCPTool = {
    name: 'getI18nScanResults',
    description:
      'Read the i18n SEO scan report currently displayed on this page, if any.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => {
      if (isScanning) return 'A scan is in progress; no report yet.';

      return result
        ? describeResult(result)
        : 'No scan has been run on this page yet. Use `createWebsiteI18nScan`.';
    },
  };

  return [scanWebsite, getScanResults];
};
