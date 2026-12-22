import { html, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import intlayerConfigSource from '../../intlayer.config.ts?raw';
import viteConfigSource from '../../vite.config.ts?raw';
import type { SourceFile } from '../components/ui/CodeViewer';
import type { FeatureCardId } from '../components/ui/FeatureCard';
import { restorePreRenderedChildren } from '../components/ui/preRenderedChildren';
import routingSource from '../routing.ts?raw';
import './analytics/AnalyticsDemo';
import analyticsDemoSource from './analytics/AnalyticsDemo.ts?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import collectionsDemoSource from './collections/CollectionsDemo.ts?raw';
import compatDemoSource from './compat/CompatDemo.ts?raw';
import compatDemoMessagesSource from './compat/compatDemoI18next.content.ts?raw';
import './collections/CollectionsDemo';
import compatI18nSource from './compat/i18n.ts?raw';
import './contentFiles/ContentFilesDemo';
import contentFilesDemoSource from './contentFiles/ContentFilesDemo.ts?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import './database/DatabaseDemo';
import databaseDemoSource from './database/DatabaseDemo.ts?raw';
import databaseReadsSource from './database/reads.ts?raw';
import './editor/EditorDemo';
import editorDemoSource from './editor/EditorDemo.ts?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import './experiments/ExperimentsDemo';
import experimentsDemoSource from './experiments/ExperimentsDemo.ts?raw';
import './flags/FlagsDemo';
import flagsDemoSource from './flags/FlagsDemo.ts?raw';
import './formatting/FormattingDemo';
import formattingDemoSource from './formatting/FormattingDemo.ts?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import './html/HtmlDemo';
import htmlDemoSource from './html/HtmlDemo.ts?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import './importModes/ImportModesDemo';
import importModesDemoSource from './importModes/ImportModesDemo.ts?raw';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import './live/LiveDemo';
import liveDemoSource from './live/LiveDemo.ts?raw';
import './locale/LocaleDemo';
import localeDemoSource from './locale/LocaleDemo.ts?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import './markdown/MarkdownDemo';
import markdownDemoSource from './markdown/MarkdownDemo.ts?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import './nodes/ContentNodesDemo';
import contentNodesDemoSource from './nodes/ContentNodesDemo.ts?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import './variants/VariantsDemo';
import variantsDemoSource from './variants/VariantsDemo.ts?raw';

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
  /** The demo element of the card. */
  demo: TemplateResult;
};

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'LocaleDemo.ts', code: localeDemoSource },
      { name: 'routing.ts', code: routingSource },
    ],
    demo: html`<locale-demo></locale-demo>`,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'ContentNodesDemo.ts', code: contentNodesDemoSource },
    ],
    demo: html`<content-nodes-demo></content-nodes-demo>`,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'MarkdownDemo.ts', code: markdownDemoSource },
    ],
    demo: html`<markdown-demo></markdown-demo>`,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'HtmlDemo.ts', code: htmlDemoSource },
    ],
    demo: html`<html-demo></html-demo>`,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'FormattingDemo.ts', code: formattingDemoSource }],
    demo: html`<formatting-demo></formatting-demo>`,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'VariantsDemo.ts', code: variantsDemoSource },
    ],
    demo: html`<variants-demo></variants-demo>`,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'CollectionsDemo.ts', code: collectionsDemoSource },
    ],
    demo: html`<collections-demo></collections-demo>`,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'ImportModesDemo.ts', code: importModesDemoSource },
    ],
    demo: html`<import-modes-demo></import-modes-demo>`,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'LiveDemo.ts', code: liveDemoSource },
    ],
    demo: html`<live-demo></live-demo>`,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'EditorDemo.ts', code: editorDemoSource }],
    demo: html`<editor-demo></editor-demo>`,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'FlagsDemo.ts', code: flagsDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    demo: html`<flags-demo></flags-demo>`,
  },
  {
    id: 'experiments',
    docsPath: 'doc/concept/ab-testing',
    sources: [
      {
        name: 'experimentCta.urgent.content.ts',
        code: experimentCtaUrgentSource,
      },
      { name: 'ExperimentsDemo.ts', code: experimentsDemoSource },
    ],
    demo: html`<experiments-demo></experiments-demo>`,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [{ name: 'AnalyticsDemo.ts', code: analyticsDemoSource }],
    demo: html`<analytics-demo></analytics-demo>`,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'DatabaseDemo.ts', code: databaseDemoSource },
      { name: 'intlayer.config.ts', code: intlayerConfigSource },
    ],
    demo: html`<database-demo></database-demo>`,
  },
  {
    id: 'contentFiles',
    docsPath: 'doc/concept/content-rules',
    sources: [
      { name: 'perLocale.fr.content.ts', code: perLocaleSource },
      { name: 'guide.en.content.md', code: markdownFileSource },
      { name: 'schemaProfile.content.ts', code: schemaProfileSource },
      { name: 'ContentFilesDemo.ts', code: contentFilesDemoSource },
    ],
    demo: html`<content-files-demo></content-files-demo>`,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'CompatDemo.ts', code: compatDemoSource },
      { name: 'i18n.ts', code: compatI18nSource },
      { name: 'compatDemoI18next.content.ts', code: compatDemoMessagesSource },
      { name: 'vite.config.ts', code: viteConfigSource },
    ],
    // Defined on demand (`main.ts`): i18next stays out of the main chunk.
    // Until then, the element shows its pre-rendered markup
    demo: html`<compat-demo ${ref(restorePreRenderedChildren)}></compat-demo>`,
  },
];
