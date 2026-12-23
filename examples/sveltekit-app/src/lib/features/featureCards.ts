import type { Component } from 'svelte';
import intlayerConfigSource from '../../../intlayer.config.ts?raw';
import viteConfigSource from '../../../vite.config.ts?raw';
import paramsSource from '../../params.ts?raw';
import layoutSource from '../../routes/+layout.svelte?raw';
import type { SourceFile } from '../components/ui/CodeViewer.svelte';
import type { FeatureCardId } from '../components/ui/FeatureCard.svelte';
import AnalyticsDemo from './analytics/AnalyticsDemo.svelte';
import analyticsDemoSource from './analytics/AnalyticsDemo.svelte?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import CollectionsDemo from './collections/CollectionsDemo.svelte';
import collectionsDemoSource from './collections/CollectionsDemo.svelte?raw';
import compatDemoContentSource from './compat/compatDemo.content.ts?raw';
import CompatDemo from './compat/CompatDemo.svelte';
import compatSetupSource from './compat/i18n.ts?raw';
import svelteI18nDemoSource from './compat/SvelteI18nDemo.svelte?raw';
import ContentFilesDemo from './contentFiles/ContentFilesDemo.svelte';
import contentFilesCardSource from './contentFiles/ContentFilesDemo.svelte?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import DatabaseDemo from './database/DatabaseDemo.svelte';
import databaseDemoSource from './database/DatabaseDemo.svelte?raw';
import databaseReadsSource from './database/reads.ts?raw';
import EditorDemo from './editor/EditorDemo.svelte';
import editorDemoSource from './editor/EditorDemo.svelte?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import ExperimentsDemo from './experiments/ExperimentsDemo.svelte';
import experimentsDemoSource from './experiments/ExperimentsDemo.svelte?raw';
import FlagsDemo from './flags/FlagsDemo.svelte';
import flagsDemoSource from './flags/FlagsDemo.svelte?raw';
import FormattingDemo from './formatting/FormattingDemo.svelte';
import formattingDemoSource from './formatting/FormattingDemo.svelte?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import HtmlDemo from './html/HtmlDemo.svelte';
import htmlDemoSource from './html/HtmlDemo.svelte?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import ImportModesDemo from './importModes/ImportModesDemo.svelte';
import importModesDemoSource from './importModes/ImportModesDemo.svelte?raw';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import LiveDemo from './live/LiveDemo.svelte';
import liveDemoSource from './live/LiveDemo.svelte?raw';
import LocaleDemo from './locale/LocaleDemo.svelte';
import localeDemoSource from './locale/LocaleDemo.svelte?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import MarkdownDemo from './markdown/MarkdownDemo.svelte';
import markdownDemoSource from './markdown/MarkdownDemo.svelte?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import ContentNodesDemo from './nodes/ContentNodesDemo.svelte';
import contentNodesDemoSource from './nodes/ContentNodesDemo.svelte?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import namedVariantsSource from './variants/NamedVariants.svelte?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import VariantsDemo from './variants/VariantsDemo.svelte';
import variantsDemoSource from './variants/VariantsDemo.svelte?raw';

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab. */
  sources: readonly SourceFile[];
  Demo: Component;
};

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [
      { name: 'LocaleDemo.svelte', code: localeDemoSource },
      { name: 'params.ts', code: paramsSource },
      { name: '+layout.svelte', code: layoutSource },
    ],
    Demo: LocaleDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'ContentNodesDemo.svelte', code: contentNodesDemoSource },
    ],
    Demo: ContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'MarkdownDemo.svelte', code: markdownDemoSource },
    ],
    Demo: MarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'HtmlDemo.svelte', code: htmlDemoSource },
    ],
    Demo: HtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'FormattingDemo.svelte', code: formattingDemoSource }],
    Demo: FormattingDemo,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'VariantsDemo.svelte', code: variantsDemoSource },
      { name: 'NamedVariants.svelte', code: namedVariantsSource },
    ],
    Demo: VariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'CollectionsDemo.svelte', code: collectionsDemoSource },
    ],
    Demo: CollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'ImportModesDemo.svelte', code: importModesDemoSource },
    ],
    Demo: ImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'LiveDemo.svelte', code: liveDemoSource },
    ],
    Demo: LiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'EditorDemo.svelte', code: editorDemoSource }],
    Demo: EditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'FlagsDemo.svelte', code: flagsDemoSource },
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
      { name: 'ExperimentsDemo.svelte', code: experimentsDemoSource },
    ],
    Demo: ExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [{ name: 'AnalyticsDemo.svelte', code: analyticsDemoSource }],
    Demo: AnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'DatabaseDemo.svelte', code: databaseDemoSource },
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
      { name: 'ContentFilesDemo.svelte', code: contentFilesCardSource },
    ],
    Demo: ContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'SvelteI18nDemo.svelte', code: svelteI18nDemoSource },
      { name: 'i18n.ts', code: compatSetupSource },
      { name: 'compatDemo.content.ts', code: compatDemoContentSource },
      { name: 'vite.config.ts', code: viteConfigSource },
    ],
    Demo: CompatDemo,
  },
];
