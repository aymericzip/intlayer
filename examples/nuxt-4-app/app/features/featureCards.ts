import { type Component, defineAsyncComponent } from 'vue';
import intlayerConfigSource from '../../intlayer.config.ts?raw';
import useLocaleSwitchSource from '../components/layout/useLocaleSwitch.ts?raw';
import type { SourceFile } from '../components/ui/sourceFile';
import useShowcaseHeadSource from '../composables/useShowcaseHead.ts?raw';
import AnalyticsDemo from './analytics/AnalyticsDemo.vue';
import analyticsDemoSource from './analytics/AnalyticsDemo.vue?raw';
import useVisitEventsSource from './analytics/useVisitEvents.ts?raw';
import changelogItemSource from './collections/changelog.v3-0.content.ts?raw';
import changelogEntrySource from './collections/ChangelogEntry.vue?raw';
import CollectionsDemo from './collections/CollectionsDemo.vue';
import collectionsDemoSource from './collections/CollectionsDemo.vue?raw';
import compatDemoVueI18nSource from './compat/compatDemoVueI18n.content.ts?raw';
import nuxtI18nDemoSource from './compat/NuxtI18nDemo.vue?raw';
import pluralRulesSource from './compat/pluralRules.ts?raw';
import vueI18nDemoSource from './compat/VueI18nDemo.vue?raw';
import ContentFilesDemo from './contentFiles/ContentFilesDemo.vue';
import contentFilesDemoSource from './contentFiles/ContentFilesDemo.vue?raw';
import markdownFileSource from './contentFiles/guide.en.content.md?raw';
import markdownGuideSource from './contentFiles/MarkdownGuide.vue?raw';
import perLocaleSource from './contentFiles/perLocale.fr.content.ts?raw';
import schemaProfileSource from './contentFiles/schemaProfile.content.ts?raw';
import DatabaseDemo from './database/DatabaseDemo.vue';
import databaseDemoSource from './database/DatabaseDemo.vue?raw';
import postDetailViewSource from './database/PostDetailView.vue?raw';
import databaseReadsSource from './database/reads.ts?raw';
import EditorDemo from './editor/EditorDemo.vue';
import editorDemoSource from './editor/EditorDemo.vue?raw';
import experimentCtaUrgentSource from './experiments/experimentCta.urgent.content.ts?raw';
import ExperimentsDemo from './experiments/ExperimentsDemo.vue';
import experimentsDemoSource from './experiments/ExperimentsDemo.vue?raw';
import type { FeatureCardId } from './featureCardId';
import FlagsDemo from './flags/FlagsDemo.vue';
import flagsDemoSource from './flags/FlagsDemo.vue?raw';
import useHydratedLocationSource from './flags/useHydratedLocation.ts?raw';
import FormattingDemo from './formatting/FormattingDemo.vue';
import formattingDemoSource from './formatting/FormattingDemo.vue?raw';
import htmlCardSource from './html/htmlCard.content.ts?raw';
import htmlComponentsSource from './html/htmlComponents.ts?raw';
import HtmlDemo from './html/HtmlDemo.vue';
import htmlDemoSource from './html/HtmlDemo.vue?raw';
import dynamicContentSource from './importModes/DynamicContent.vue?raw';
import importModeDynamicSource from './importModes/importModeDynamic.content.ts?raw';
import ImportModesDemo from './importModes/ImportModesDemo.vue';
import importModesDemoSource from './importModes/ImportModesDemo.vue?raw';
import modePanelSource from './importModes/ModePanel.vue?raw';
import outsideComponentSource from './importModes/OutsideComponent.vue?raw';
import liveDemoContentSource from './live/liveDemo.content.ts?raw';
import LiveDemo from './live/LiveDemo.vue';
import liveDemoSource from './live/LiveDemo.vue?raw';
import useChangeCountSource from './live/useChangeCount.ts?raw';
import useIsBehindLiveProxySource from './live/useIsBehindLiveProxy.ts?raw';
import LocaleDemo from './locale/LocaleDemo.vue';
import localeDemoSource from './locale/LocaleDemo.vue?raw';
import markdownCardSource from './markdown/markdownCard.content.ts?raw';
import MarkdownDemo from './markdown/MarkdownDemo.vue';
import markdownDemoSource from './markdown/MarkdownDemo.vue?raw';
import markdownMetadataSource from './markdown/MarkdownMetadata.vue?raw';
import contentNodesSource from './nodes/contentNodes.content.ts?raw';
import ContentNodesDemo from './nodes/ContentNodesDemo.vue';
import contentNodesDemoSource from './nodes/ContentNodesDemo.vue?raw';
import ambientVariantSource from './variants/AmbientVariant.vue?raw';
import heroSource from './variants/hero.content.ts?raw';
import heroPromoSource from './variants/hero.promo.content.ts?raw';
import namedVariantsSource from './variants/NamedVariants.vue?raw';
import objectVariantsSource from './variants/ObjectVariants.vue?raw';
import productHeadphonesSource from './variants/product.headphones.content.ts?raw';
import toneMessageSource from './variants/ToneMessage.vue?raw';
import variantScopeSource from './variants/VariantScope.vue?raw';
import VariantsDemo from './variants/VariantsDemo.vue';
import variantsDemoSource from './variants/VariantsDemo.vue?raw';

export type { FeatureCardId } from './featureCardId';

/**
 * The compat adapters card bundles the vue-i18n adapter components: its own
 * chunk keeps them out of the main one. The server render waits for it, so
 * the pre-rendered HTML holds the demo, and hydration resumes once it loads.
 */
const CompatDemo = defineAsyncComponent(
  () => import('./compat/CompatDemo.vue')
);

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
      { name: 'LocaleDemo.vue', code: localeDemoSource },
      { name: 'useLocaleSwitch.ts', code: useLocaleSwitchSource },
      { name: 'useShowcaseHead.ts', code: useShowcaseHeadSource },
    ],
    Demo: LocaleDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      { name: 'contentNodes.content.ts', code: contentNodesSource },
      { name: 'ContentNodesDemo.vue', code: contentNodesDemoSource },
    ],
    Demo: ContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      { name: 'markdownCard.content.ts', code: markdownCardSource },
      { name: 'MarkdownDemo.vue', code: markdownDemoSource },
      { name: 'MarkdownMetadata.vue', code: markdownMetadataSource },
    ],
    Demo: MarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      { name: 'htmlCard.content.ts', code: htmlCardSource },
      { name: 'HtmlDemo.vue', code: htmlDemoSource },
      { name: 'htmlComponents.ts', code: htmlComponentsSource },
    ],
    Demo: HtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [{ name: 'FormattingDemo.vue', code: formattingDemoSource }],
    Demo: FormattingDemo,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      { name: 'hero.content.ts', code: heroSource },
      { name: 'hero.promo.content.ts', code: heroPromoSource },
      { name: 'product.headphones.content.ts', code: productHeadphonesSource },
      { name: 'VariantsDemo.vue', code: variantsDemoSource },
      { name: 'NamedVariants.vue', code: namedVariantsSource },
      { name: 'ObjectVariants.vue', code: objectVariantsSource },
      { name: 'AmbientVariant.vue', code: ambientVariantSource },
      { name: 'VariantScope.vue', code: variantScopeSource },
      { name: 'ToneMessage.vue', code: toneMessageSource },
    ],
    Demo: VariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      { name: 'changelog.v3-0.content.ts', code: changelogItemSource },
      { name: 'CollectionsDemo.vue', code: collectionsDemoSource },
      { name: 'ChangelogEntry.vue', code: changelogEntrySource },
    ],
    Demo: CollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      { name: 'importModeDynamic.content.ts', code: importModeDynamicSource },
      { name: 'ImportModesDemo.vue', code: importModesDemoSource },
      { name: 'ModePanel.vue', code: modePanelSource },
      { name: 'DynamicContent.vue', code: dynamicContentSource },
      { name: 'OutsideComponent.vue', code: outsideComponentSource },
    ],
    Demo: ImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      { name: 'liveDemo.content.ts', code: liveDemoContentSource },
      { name: 'LiveDemo.vue', code: liveDemoSource },
      { name: 'useIsBehindLiveProxy.ts', code: useIsBehindLiveProxySource },
      { name: 'useChangeCount.ts', code: useChangeCountSource },
    ],
    Demo: LiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [{ name: 'EditorDemo.vue', code: editorDemoSource }],
    Demo: EditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      { name: 'FlagsDemo.vue', code: flagsDemoSource },
      { name: 'useHydratedLocation.ts', code: useHydratedLocationSource },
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
      { name: 'ExperimentsDemo.vue', code: experimentsDemoSource },
    ],
    Demo: ExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [
      { name: 'AnalyticsDemo.vue', code: analyticsDemoSource },
      { name: 'useVisitEvents.ts', code: useVisitEventsSource },
    ],
    Demo: AnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      { name: 'reads.ts', code: databaseReadsSource },
      { name: 'DatabaseDemo.vue', code: databaseDemoSource },
      { name: 'PostDetailView.vue', code: postDetailViewSource },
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
      { name: 'ContentFilesDemo.vue', code: contentFilesDemoSource },
      { name: 'MarkdownGuide.vue', code: markdownGuideSource },
    ],
    Demo: ContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      { name: 'NuxtI18nDemo.vue', code: nuxtI18nDemoSource },
      { name: 'VueI18nDemo.vue', code: vueI18nDemoSource },
      {
        name: 'compatDemoVueI18n.content.ts',
        code: compatDemoVueI18nSource,
      },
      { name: 'pluralRules.ts', code: pluralRulesSource },
    ],
    Demo: CompatDemo,
  },
];
