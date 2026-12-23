import intlayerConfigSource from '../../../intlayer.config.ts?raw';
import viteConfigSource from '../../../vite.config.ts?raw';
import type { SourceFile } from '../components/ui/codeViewer';
import type { FeatureCardId } from '../components/ui/featureCard';
import localePageSource from '../pages/[locale].page.ts?raw';
import showcaseRouteMetaSource from '../utils/showcaseRouteMeta.ts?raw';
import analyticsDemoSource from './analytics/analyticsDemo.ts?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import collectionsDemoSource from './collections/collectionsDemo.ts?raw';
import compatDemoContentSource from './compat/compatDemo.content.ts?raw';
import compatDemoSource from './compat/compatDemo.ts?raw';
import ngxTranslateDemoSource from './compat/ngxTranslateDemo.ts?raw';
import contentFilesDemoSource from './contentFiles/contentFilesDemo.ts?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import databaseDemoSource from './database/databaseDemo.ts?raw';
import databaseReadsSource from './database/reads.ts?raw';
import editorDemoSource from './editor/editorDemo.ts?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import experimentsDemoSource from './experiments/experimentsDemo.ts?raw';
import flagsDemoSource from './flags/flagsDemo.ts?raw';
import formattingDemoSource from './formatting/formattingDemo.ts?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import htmlDemoSource from './html/htmlDemo.ts?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import importModesDemoSource from './importModes/importModesDemo.ts?raw';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import liveDemoSource from './live/liveDemo.ts?raw';
import localeDemoSource from './locale/localeDemo.ts?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import markdownDemoSource from './markdown/markdownDemo.ts?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import contentNodesDemoSource from './nodes/contentNodesDemo.ts?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import variantsDemoSource from './variants/variantsDemo.ts?raw';

/** The frame of a card: its docs and the files of its code tab. */
export type FeatureCardDefinition = {
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
};

/**
 * Every card, in the order of the page. The demos are in the template of
 * `showcasePage.ts`: each one is a lazy `@defer` block.
 */
export const featureCards = {
  locale: {
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'localeDemo.ts', code: localeDemoSource },
      { name: '[locale].page.ts', code: localePageSource },
      { name: 'showcaseRouteMeta.ts', code: showcaseRouteMetaSource },
    ],
  },
  nodes: {
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'contentNodesDemo.ts', code: contentNodesDemoSource },
    ],
  },
  markdown: {
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'markdownDemo.ts', code: markdownDemoSource },
    ],
  },
  html: {
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'htmlDemo.ts', code: htmlDemoSource },
    ],
  },
  formatting: {
    docsPath: 'doc/formatters',
    sources: [{ name: 'formattingDemo.ts', code: formattingDemoSource }],
  },
  variants: {
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'variantsDemo.ts', code: variantsDemoSource },
    ],
  },
  collections: {
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'collectionsDemo.ts', code: collectionsDemoSource },
    ],
  },
  importModes: {
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'importModesDemo.ts', code: importModesDemoSource },
    ],
  },
  live: {
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'liveDemo.ts', code: liveDemoSource },
    ],
  },
  editor: {
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'editorDemo.ts', code: editorDemoSource }],
  },
  flags: {
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'flagsDemo.ts', code: flagsDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
  },
  experiments: {
    docsPath: 'doc/concept/ab-testing',
    sources: [
      {
        name: 'experimentCta.urgent.content.ts',
        code: experimentCtaUrgentSource,
      },
      { name: 'experimentsDemo.ts', code: experimentsDemoSource },
    ],
  },
  analytics: {
    docsPath: 'doc/concept/analytics',
    sources: [{ name: 'analyticsDemo.ts', code: analyticsDemoSource }],
  },
  database: {
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'databaseDemo.ts', code: databaseDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
  },
  contentFiles: {
    docsPath: 'doc/concept/content-rules',
    sources: [
      { name: 'perLocale.fr.content.ts', code: perLocaleSource },
      { name: 'guide.en.content.md', code: markdownFileSource },
      { name: 'schemaProfile.content.ts', code: schemaProfileSource },
      { name: 'contentFilesDemo.ts', code: contentFilesDemoSource },
    ],
  },
  compat: {
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'ngxTranslateDemo.ts', code: ngxTranslateDemoSource },
      { name: 'compatDemo.content.ts', code: compatDemoContentSource },
      { name: 'compatDemo.ts', code: compatDemoSource },
      { name: 'vite.config.ts', code: viteConfigSource },
    ],
  },
} as const satisfies Record<FeatureCardId, FeatureCardDefinition>;

/** Every card id, in the order of the page. */
export const featureCardIds = Object.keys(featureCards) as FeatureCardId[];
