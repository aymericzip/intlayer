import { type FC, lazy } from 'react';
import intlayerConfigSource from '../../intlayer.config.ts?raw';
import viteConfigSource from '../../vite.config.ts?raw';
import type { SourceFile } from '../components/ui/CodeViewer';
import type { FeatureCardId } from '../components/ui/FeatureCard';
import rootSource from '../root.tsx?raw';
import routesSource from '../routes.ts?raw';
import localeIndexRouteSource from '../routes/($locale)._index.tsx?raw';
import pageMetaSource from '../utils/getPageMeta.ts?raw';
import { AnalyticsDemo } from './analytics/AnalyticsDemo';
import analyticsDemoSource from './analytics/AnalyticsDemo.tsx?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import { CollectionsDemo } from './collections/CollectionsDemo';
import collectionsDemoSource from './collections/CollectionsDemo.tsx?raw';
import compatDemoContentSource from './compat/compatDemo.content.ts?raw';
import compatDemoI18nextContentSource from './compat/compatDemoI18next.content.ts?raw';
import linguiDemoSource from './compat/LinguiDemo.tsx?raw';
import reactI18nextDemoSource from './compat/ReactI18nextDemo.tsx?raw';
import reactIntlDemoSource from './compat/ReactIntlDemo.tsx?raw';
import useIntlDemoSource from './compat/UseIntlDemo.tsx?raw';
import { ContentFilesDemo } from './contentFiles/ContentFilesDemo';
import contentFilesCardSource from './contentFiles/ContentFilesDemo.tsx?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import { DatabaseDemo } from './database/DatabaseDemo';
import databaseDemoSource from './database/DatabaseDemo.tsx?raw';
import databaseReadsSource from './database/reads.ts?raw';
import { EditorDemo } from './editor/EditorDemo';
import editorDemoSource from './editor/EditorDemo.tsx?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import { ExperimentsDemo } from './experiments/ExperimentsDemo';
import experimentsDemoSource from './experiments/ExperimentsDemo.tsx?raw';
import { FlagsDemo } from './flags/FlagsDemo';
import flagsDemoSource from './flags/FlagsDemo.tsx?raw';
import { FormattingDemo } from './formatting/FormattingDemo';
import formattingDemoSource from './formatting/FormattingDemo.tsx?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import { HtmlDemo } from './html/HtmlDemo';
import htmlDemoSource from './html/HtmlDemo.tsx?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import { ImportModesDemo } from './importModes/ImportModesDemo';
import importModesDemoSource from './importModes/ImportModesDemo.tsx?raw';
import { LiveDemo } from './live/LiveDemo';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import liveDemoSource from './live/LiveDemo.tsx?raw';
import { LocaleDemo } from './locale/LocaleDemo';
import localeDemoSource from './locale/LocaleDemo.tsx?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import { MarkdownDemo } from './markdown/MarkdownDemo';
import markdownDemoSource from './markdown/MarkdownDemo.tsx?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import { ContentNodesDemo } from './nodes/ContentNodesDemo';
import contentNodesDemoSource from './nodes/ContentNodesDemo.tsx?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import { VariantsDemo } from './variants/VariantsDemo';
import variantsDemoSource from './variants/VariantsDemo.tsx?raw';

/**
 * The compat adapters card bundles four adapters: its own chunk keeps them out
 * of the main one. The server render waits for it, so the HTML holds every
 * tab, and hydration resumes once it loads.
 */
const CompatDemo = lazy(async () => ({
  default: (await import('./compat/CompatDemo')).CompatDemo,
}));

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
  Demo: FC;
};

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'LocaleDemo.tsx', code: localeDemoSource },
      { name: 'root.tsx', code: rootSource },
      { name: 'routes.ts', code: routesSource },
      { name: '($locale)._index.tsx', code: localeIndexRouteSource },
      { name: 'getPageMeta.ts', code: pageMetaSource },
    ],
    Demo: LocaleDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'ContentNodesDemo.tsx', code: contentNodesDemoSource },
    ],
    Demo: ContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'MarkdownDemo.tsx', code: markdownDemoSource },
    ],
    Demo: MarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'HtmlDemo.tsx', code: htmlDemoSource },
    ],
    Demo: HtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'FormattingDemo.tsx', code: formattingDemoSource }],
    Demo: FormattingDemo,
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
    Demo: VariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'CollectionsDemo.tsx', code: collectionsDemoSource },
    ],
    Demo: CollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'ImportModesDemo.tsx', code: importModesDemoSource },
    ],
    Demo: ImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'LiveDemo.tsx', code: liveDemoSource },
    ],
    Demo: LiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'EditorDemo.tsx', code: editorDemoSource }],
    Demo: EditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'FlagsDemo.tsx', code: flagsDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    Demo: FlagsDemo,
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
    Demo: ExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [{ name: 'AnalyticsDemo.tsx', code: analyticsDemoSource }],
    Demo: AnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'DatabaseDemo.tsx', code: databaseDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    Demo: DatabaseDemo,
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
    Demo: ContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'ReactI18nextDemo.tsx', code: reactI18nextDemoSource },
      {
        name: 'compatDemoI18next.content.ts',
        code: compatDemoI18nextContentSource,
      },
      { name: 'ReactIntlDemo.tsx', code: reactIntlDemoSource },
      { name: 'UseIntlDemo.tsx', code: useIntlDemoSource },
      { name: 'LinguiDemo.tsx', code: linguiDemoSource },
      { name: 'compatDemo.content.ts', code: compatDemoContentSource },
      { name: 'vite.config.ts', code: viteConfigSource },
    ],
    Demo: CompatDemo,
  },
];
