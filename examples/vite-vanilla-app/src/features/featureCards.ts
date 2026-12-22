import intlayerConfigSource from '../../intlayer.config.ts?raw';
import viteConfigSource from '../../vite.config.ts?raw';
import analyticsSource from '../analytics.ts?raw';
import type { SourceFile } from '../components/ui/codeViewer';
import type { FeatureCardId } from '../components/ui/featureCard';
import type { SafeHtml } from '../components/ui/html';
import routerSource from '../router.ts?raw';
import {
  mountAnalyticsDemo,
  renderAnalyticsDemo,
} from './analytics/analyticsDemo';
import analyticsDemoSource from './analytics/analyticsDemo.ts?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import { renderCollectionsDemo } from './collections/collectionsDemo';
import collectionsDemoSource from './collections/collectionsDemo.ts?raw';
import compatDemoSource from './compat/compatDemo.ts?raw';
import compatDemoMessagesSource from './compat/compatDemoI18next.content.ts?raw';
import compatI18nSource from './compat/i18n.ts?raw';
import { mountCompatDemo, renderCompatDemo } from './compat/lazyCompatDemo';
import { renderContentFilesDemo } from './contentFiles/contentFilesDemo';
import contentFilesDemoSource from './contentFiles/contentFilesDemo.ts?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import { mountDatabaseDemo, renderDatabaseDemo } from './database/databaseDemo';
import databaseDemoSource from './database/databaseDemo.ts?raw';
import databaseReadsSource from './database/reads.ts?raw';
import { renderEditorDemo } from './editor/editorDemo';
import editorDemoSource from './editor/editorDemo.ts?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import {
  mountExperimentsDemo,
  renderExperimentsDemo,
} from './experiments/experimentsDemo';
import experimentsDemoSource from './experiments/experimentsDemo.ts?raw';
import { mountFlagsDemo, renderFlagsDemo } from './flags/flagsDemo';
import flagsDemoSource from './flags/flagsDemo.ts?raw';
import { renderFormattingDemo } from './formatting/formattingDemo';
import formattingDemoSource from './formatting/formattingDemo.ts?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import htmlComponentsSource from './html/htmlComponents.ts?raw';
import { renderHtmlDemo } from './html/htmlDemo';
import htmlDemoSource from './html/htmlDemo.ts?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import {
  mountImportModesDemo,
  renderImportModesDemo,
} from './importModes/importModesDemo';
import importModesDemoSource from './importModes/importModesDemo.ts?raw';
import { mountLiveDemo, renderLiveDemo } from './live/liveDemo';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import liveDemoSource from './live/liveDemo.ts?raw';
import { mountLocaleDemo, renderLocaleDemo } from './locale/localeDemo';
import localeDemoSource from './locale/localeDemo.ts?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import { renderMarkdownDemo } from './markdown/markdownDemo';
import markdownDemoSource from './markdown/markdownDemo.ts?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import { renderContentNodesDemo } from './nodes/contentNodesDemo';
import contentNodesDemoSource from './nodes/contentNodesDemo.ts?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import { renderVariantsDemo } from './variants/variantsDemo';
import variantsDemoSource from './variants/variantsDemo.ts?raw';

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
  /** Renders the demo, at build time and in the browser. */
  renderDemo: () => SafeHtml;
  /**
   * Runs in the browser after each render of the page: reads browser values
   * (storage, flags of the visit), starts requests, subscribes once.
   */
  mountDemo?: () => void;
};

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'localeDemo.ts', code: localeDemoSource },
      { name: 'router.ts', code: routerSource },
    ],
    renderDemo: renderLocaleDemo,
    mountDemo: mountLocaleDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'contentNodesDemo.ts', code: contentNodesDemoSource },
    ],
    renderDemo: renderContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'markdownDemo.ts', code: markdownDemoSource },
    ],
    renderDemo: renderMarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'htmlDemo.ts', code: htmlDemoSource },
      { name: 'htmlComponents.ts', code: htmlComponentsSource },
    ],
    renderDemo: renderHtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'formattingDemo.ts', code: formattingDemoSource }],
    renderDemo: renderFormattingDemo,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'variantsDemo.ts', code: variantsDemoSource },
    ],
    renderDemo: renderVariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'collectionsDemo.ts', code: collectionsDemoSource },
    ],
    renderDemo: renderCollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'importModesDemo.ts', code: importModesDemoSource },
    ],
    renderDemo: renderImportModesDemo,
    mountDemo: mountImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'liveDemo.ts', code: liveDemoSource },
    ],
    renderDemo: renderLiveDemo,
    mountDemo: mountLiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'editorDemo.ts', code: editorDemoSource }],
    renderDemo: renderEditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'flagsDemo.ts', code: flagsDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    renderDemo: renderFlagsDemo,
    mountDemo: mountFlagsDemo,
  },
  {
    id: 'experiments',
    docsPath: 'doc/concept/ab-testing',
    sources: [
      {
        name: 'experimentCta.urgent.content.ts',
        code: experimentCtaUrgentSource,
      },
      { name: 'experimentsDemo.ts', code: experimentsDemoSource },
    ],
    renderDemo: renderExperimentsDemo,
    mountDemo: mountExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [
      { name: 'analyticsDemo.ts', code: analyticsDemoSource },
      { name: 'analytics.ts', code: analyticsSource },
    ],
    renderDemo: renderAnalyticsDemo,
    mountDemo: mountAnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'databaseDemo.ts', code: databaseDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    renderDemo: renderDatabaseDemo,
    mountDemo: mountDatabaseDemo,
  },
  {
    id: 'contentFiles',
    docsPath: 'doc/concept/content-rules',
    sources: [
      { name: 'perLocale.fr.content.ts', code: perLocaleSource },
      { name: 'guide.en.content.md', code: markdownFileSource },
      { name: 'schemaProfile.content.ts', code: schemaProfileSource },
      { name: 'contentFilesDemo.ts', code: contentFilesDemoSource },
    ],
    renderDemo: renderContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'compatDemo.ts', code: compatDemoSource },
      { name: 'i18n.ts', code: compatI18nSource },
      { name: 'compatDemoI18next.content.ts', code: compatDemoMessagesSource },
      { name: 'vite.config.ts', code: viteConfigSource },
    ],
    renderDemo: renderCompatDemo,
    mountDemo: mountCompatDemo,
  },
];
