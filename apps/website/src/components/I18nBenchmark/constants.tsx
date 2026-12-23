import FluentVueLogo from './logo/fluent-vue.webp';
import FormatJSLogo from './logo/format-js.webp';
import GTLogo from './logo/general-translation.webp';
import I18nextLogo from './logo/i18next.webp';
import LingoDevLogo from './logo/lingo-dev.webp';
import LinguiLogo from './logo/lingui.webp';
import NextInternationalLogo from './logo/next-international.webp';
import NextIntlLogo from './logo/next-intl.webp';
import NextTranslateLogo from './logo/next-translate.webp';
import ParaglideJSLogo from './logo/paraglide.webp';
import SolidPrimitivesI18nLogo from './logo/solid-primitives.webp';
import SvelteI18nLogo from './logo/svelte-i18n.webp';
import TolgeeLogo from './logo/tolgee.webp';
import VueI18nLogo from './logo/vue-i18n.webp';
import WuchaleLogo from './logo/wuchale.webp';

/** Frameworks covered by the benchmark reports. */
export type FrameworkKey =
  | 'nextjs'
  | 'tanstack'
  | 'vite-vue'
  | 'vite-solid'
  | 'vite-svelte';

/** Loading strategy an app was built with (one summary file per category). */
export type BenchmarkCategory =
  | 'static'
  | 'dynamic'
  | 'scoped-static'
  | 'scoped-dynamic';

/** Average of a measurement with the range observed across runs. */
export type MetricData = { avg: number; min: number; max: number };

/**
 * One measured area of a report (`pageBundle`, `components`, `reactivity`,
 * `rendering`). Fields vary per section, so values are read defensively.
 */
export type BenchmarkSection = {
  status?: string;
  byLocale?: Record<string, Record<string, unknown>>;
  [field: string]: unknown;
};

export type CategoryBenchmark = {
  isFallback?: boolean;
  pageBundle?: BenchmarkSection;
  components?: BenchmarkSection;
  reactivity?: BenchmarkSection;
  rendering?: BenchmarkSection;
};

export type LibraryBenchmark = {
  global?: {
    version?: string | null;
    libSize?: { status?: string; gzip?: number };
  };
} & Partial<Record<BenchmarkCategory, CategoryBenchmark | null>>;

/** Shape of `summarize-<framework>-<category>.json` from benchmark-i18n. */
export type BenchmarkSummary = {
  meta?: { framework?: string; generatedAt?: string };
  libs: Record<string, LibraryBenchmark>;
};

/** One measured release of a library, as listed in `report/history/index.json`. */
export type LibraryVersionEntry = {
  version: string;
  /** Path of the version report, relative to `report/history/`. */
  path: string;
  updatedAt: string;
  /** Categories measured with this release, per framework. */
  frameworks: Partial<Record<FrameworkKey, BenchmarkCategory[]>>;
};

/** Paths of the compact release timelines of one library on one framework. */
export type LibraryTimelineRef = {
  /** Newest releases only (10 at most). */
  latest: string;
  /** Every measured release. */
  all: string;
  /** Number of releases in `all`. */
  versions: number;
};

/** Shape of `report/history/index.json` from benchmark-i18n. */
export type BenchmarkHistoryIndex = {
  libs: Record<
    string,
    {
      package: string;
      versions: LibraryVersionEntry[];
      timelines?: Partial<Record<FrameworkKey, LibraryTimelineRef>>;
    }
  >;
};

/**
 * One release in a timeline. Shaped like a {@link LibraryBenchmark}, so the
 * metric extractors read it unchanged.
 */
export type LibraryRelease = LibraryBenchmark & {
  version: string;
  updatedAt: string;
  /** Version inferred from a lockfile after the fact, not recorded at measurement. */
  inferred?: boolean;
};

/**
 * Shape of `report/history/<lib>/timeline/<framework>[.latest].json`: the
 * releases of a library on one framework, without per-page details.
 */
export type LibraryTimeline = {
  library: string;
  /** npm package the version belongs to (e.g. `next-i18next`, not `i18next`). */
  package: string;
  framework: FrameworkKey;
  /** Releases measured on the framework, including those not in this file. */
  totalVersions: number;
  /** Newest first. */
  versions: LibraryRelease[];
};

export type ChartItem = {
  label: string;
  libId: string;
  value: number;
  min: number;
  max: number;
  color: string;
  version: string | null;
};

export type LibInfo = {
  id: string;
  name: string;
  version: string | null;
};

/** Main Intlayer package of a framework, whose scores head the benchmark. */
export const isMainIntlayerLib = (id: string): boolean =>
  id === 'intlayer' || id === 'next-intlayer';

export const isIntlayerLib = (id: string): boolean =>
  id.includes('intlayer') || id.startsWith('@intlayer/');

const DEFAULT_LIB_COLOR = '#94a3b8';

const LIB_COLORS: Record<string, string> = {
  'next-intl': '#64b5dc',
  'use-intl': '#64b5dc',
  'next-i18next': '#0b786e',
  'react-i18next': '#0b786e',
  i18next: '#0b786e',
  lingui: '#d8403e',
  'js-lingui': '#d8403e',
  '@lingui/core': '#d8403e',
  '@lingui/react': '#d8403e',
  'gt-next': '#73807c',
  'gt-react': '#73807c',
  gt: '#73807c',
  tolgee: '#ec407a',
  'tolgee-js': '#ec407a',
  '@tolgee/react': '#ec407a',
  '@tolgee/vue': '#ec407a',
  '@tolgee/svelte': '#ec407a',
  '@tolgee/web': '#ec407a',
  'paraglide-next': '#d09028',
  paraglide: '#d09028',
  'paraglide-js': '#d09028',
  '@inlang/paraglide-js': '#d09028',
  'lingo.dev': '#6ae301',
  'react-intl': '#8b5cf6',
  formatjs: '#8b5cf6',
  wuchale: '#80dcd1',
  'next-translate': '#752424',
  'next-international': '#5b5b5b',
  'vue-i18n': '#41b883',
  'fluent-vue': '#41b883',
  'svelte-i18n': '#ff3e00',
  'primitives-i18n': '#2c4f7c',
  'solid-primitives': '#2c4f7c',
  '@solid-primitives/i18n': '#2c4f7c',
  base: '#334155',
};

/** Bar/legend color of a library; every Intlayer package shares one color. */
export const getLibColor = (libId: string, isDarkMode: boolean): string => {
  if (isIntlayerLib(libId)) return isDarkMode ? '#c4c4c4' : '#1e1e1e';

  return LIB_COLORS[libId] ?? DEFAULT_LIB_COLOR;
};

/**
 * Square icon per library id (96px, transparent background). Intlayer packages
 * are drawn by `LibLogo` instead.
 */
const LIB_LOGOS: Record<string, string> = {
  'next-intl': NextIntlLogo,
  'use-intl': NextIntlLogo,
  lingui: LinguiLogo,
  'next-i18next': I18nextLogo,
  'react-i18next': I18nextLogo,
  i18next: I18nextLogo,
  'gt-next': GTLogo,
  'gt-react': GTLogo,
  gt: GTLogo,
  tolgee: TolgeeLogo,
  'paraglide-next': ParaglideJSLogo,
  paraglide: ParaglideJSLogo,
  'paraglide-js': ParaglideJSLogo,
  'lingo.dev': LingoDevLogo,
  'react-intl': FormatJSLogo,
  'next-translate': NextTranslateLogo,
  'next-international': NextInternationalLogo,
  wuchale: WuchaleLogo,
  'vue-i18n': VueI18nLogo,
  'svelte-i18n': SvelteI18nLogo,
  'fluent-vue': FluentVueLogo,
  'primitives-i18n': SolidPrimitivesI18nLogo,
};

export const getLibLogoUrl = (libId: string): string | undefined =>
  LIB_LOGOS[libId];

/** Single-color logos, drawn in the text color to stay visible in both themes. */
const MONOCHROME_LOGOS: ReadonlySet<string> = new Set([
  FormatJSLogo,
  GTLogo,
  LingoDevLogo,
  NextInternationalLogo,
]);

export const isMonochromeLogo = (logoUrl: string): boolean =>
  MONOCHROME_LOGOS.has(logoUrl);
