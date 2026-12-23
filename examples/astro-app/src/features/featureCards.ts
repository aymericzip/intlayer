import astroConfigSource from '../../astro.config.ts?raw';
import intlayerConfigSource from '../../intlayer.config.ts?raw';
import localeSwitcherSource from '../components/layout/LocaleSwitcher.astro?raw';
import type showcaseContent from '../components/showcase.content';
import pageSource from '../pages/[...locale]/index.astro?raw';
import analyticsDemoSource from './analytics/AnalyticsDemo.tsx?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import collectionsDemoSource from './collections/CollectionsDemo.tsx?raw';
import compatCounterSource from './compat/compatCounter.ts?raw';
import compatDemoSource from './compat/CompatDemo.astro?raw';
import compatDemoMessagesSource from './compat/compatDemoI18next.content.ts?raw';
import contentFilesCardSource from './contentFiles/ContentFilesDemo.tsx?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import databaseDemoSource from './database/DatabaseDemo.tsx?raw';
import databaseReadsSource from './database/reads.ts?raw';
import editorCardSource from './editor/EditorCard.astro?raw';
import editorDemoSource from './editor/EditorDemo.tsx?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import experimentsDemoSource from './experiments/ExperimentsDemo.tsx?raw';
import flagsDemoSource from './flags/FlagsDemo.tsx?raw';
import formattingDemoSource from './formatting/FormattingDemo.tsx?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import htmlDemoSource from './html/HtmlDemo.tsx?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import importModesDemoSource from './importModes/ImportModesDemo.tsx?raw';
import islandsDemoSource from './islands/IslandsDemo.astro?raw';
import islandsDemoContentSource from './islands/islandsDemo.content.ts?raw';
import litIslandSource from './islands/LitIsland.ts?raw';
import preactIslandSource from './islands/preact/PreactIsland.tsx?raw';
import reactIslandSource from './islands/react/ReactIsland.tsx?raw';
import solidIslandSource from './islands/solid/SolidIsland.tsx?raw';
import svelteIslandSource from './islands/SvelteIsland.svelte?raw';
import vanillaIslandSource from './islands/vanillaIsland.ts?raw';
import vueIslandSource from './islands/VueIsland.vue?raw';
import liveCardSource from './live/LiveCard.astro?raw';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import liveDemoSource from './live/LiveDemo.tsx?raw';
import localeDemoSource from './locale/LocaleDemo.tsx?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import markdownDemoSource from './markdown/MarkdownDemo.tsx?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import contentNodesDemoSource from './nodes/ContentNodesDemo.tsx?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import variantsDemoSource from './variants/VariantsDemo.tsx?raw';

/** Key of a card in the `showcase` dictionary, also the `id` of its section. */
export type FeatureCardId = keyof (typeof showcaseContent)['content']['cards'];

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, imported with `?raw`. */
  code: string;
};

/** Frame of a card: its docs and the files of its code tab. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
};

/**
 * Every card, in the order of the page. Server-only: the `?raw` sources are
 * read by `FeatureCard.astro` at build time and never reach the browser as
 * JavaScript. The demo of each card is placed in `pages/[...locale]/index.astro`,
 * where Astro needs the island import and its `client:*` directive.
 */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'LocaleDemo.tsx', code: localeDemoSource },
      { name: '[...locale]/index.astro', code: pageSource },
      { name: 'LocaleSwitcher.astro', code: localeSwitcherSource },
    ],
  },
  {
    id: 'islands',
    docsPath: 'doc/environment/astro',
    sources: [
      { name: 'IslandsDemo.astro', code: islandsDemoSource },
      { name: 'islandsDemo.content.ts', code: islandsDemoContentSource },
      { name: 'ReactIsland.tsx', code: reactIslandSource },
      { name: 'PreactIsland.tsx', code: preactIslandSource },
      { name: 'VueIsland.vue', code: vueIslandSource },
      { name: 'SvelteIsland.svelte', code: svelteIslandSource },
      { name: 'SolidIsland.tsx', code: solidIslandSource },
      { name: 'LitIsland.ts', code: litIslandSource },
      { name: 'vanillaIsland.ts', code: vanillaIslandSource },
      { name: 'astro.config.ts', code: astroConfigSource },
    ],
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'ContentNodesDemo.tsx', code: contentNodesDemoSource },
    ],
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'MarkdownDemo.tsx', code: markdownDemoSource },
    ],
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'HtmlDemo.tsx', code: htmlDemoSource },
    ],
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'FormattingDemo.tsx', code: formattingDemoSource }],
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'VariantsDemo.tsx', code: variantsDemoSource },
    ],
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'CollectionsDemo.tsx', code: collectionsDemoSource },
    ],
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'ImportModesDemo.tsx', code: importModesDemoSource },
    ],
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'LiveDemo.tsx', code: liveDemoSource },
      { name: 'LiveCard.astro', code: liveCardSource },
    ],
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [
      { name: 'EditorDemo.tsx', code: editorDemoSource },
      { name: 'EditorCard.astro', code: editorCardSource },
    ],
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'FlagsDemo.tsx', code: flagsDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
  },
  {
    id: 'experiments',
    docsPath: 'doc/concept/ab-testing',
    sources: [
      {
        name: 'experimentCta.urgent.content.ts',
        code: experimentCtaUrgentSource,
      },
      { name: 'ExperimentsDemo.tsx', code: experimentsDemoSource },
    ],
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [{ name: 'AnalyticsDemo.tsx', code: analyticsDemoSource }],
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'DatabaseDemo.tsx', code: databaseDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
  },
  {
    id: 'contentFiles',
    docsPath: 'doc/concept/content-rules',
    sources: [
      { name: 'perLocale.fr.content.ts', code: perLocaleSource },
      { name: 'guide.en.content.md', code: markdownFileSource },
      { name: 'schemaProfile.content.ts', code: schemaProfileSource },
      { name: 'ContentFilesDemo.tsx', code: contentFilesCardSource },
    ],
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'CompatDemo.astro', code: compatDemoSource },
      { name: 'compatCounter.ts', code: compatCounterSource },
      { name: 'compatDemoI18next.content.ts', code: compatDemoMessagesSource },
      { name: 'astro.config.ts', code: astroConfigSource },
    ],
  },
];
