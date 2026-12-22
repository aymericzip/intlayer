import type { Handle } from 'remix/component';
import type { FeatureCardId } from '../components/ui/FeatureCard';
import { readSource, type SourceFile } from '../utils/readSource';
import { AnalyticsDemo } from './analytics/AnalyticsDemo';
import { CollectionsDemo } from './collections/CollectionsDemo';
import { CompatDemo } from './compat/CompatDemo';
import { ContentFilesDemo } from './contentFiles/ContentFilesDemo';
import { DatabaseDemo } from './database/DatabaseDemo';
import { EditorDemo } from './editor/EditorDemo';
import { ExperimentsDemo } from './experiments/ExperimentsDemo';
import { FlagsDemo } from './flags/FlagsDemo';
import { FormattingDemo } from './formatting/FormattingDemo';
import { HtmlDemo } from './html/HtmlDemo';
import { ImportModesDemo } from './importModes/ImportModesDemo';
import { LiveDemo } from './live/LiveDemo';
import { LocaleDemo } from './locale/LocaleDemo';
import { MarkdownDemo } from './markdown/MarkdownDemo';
import { ContentNodesDemo } from './nodes/ContentNodesDemo';
import { VariantsDemo } from './variants/VariantsDemo';

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the Code tab, read once when the server starts. */
  sources: readonly SourceFile[];
  Demo: (handle: Handle) => () => JSX.Element;
};

const source = (relativePath: string): SourceFile =>
  readSource(new URL(relativePath, import.meta.url));

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sources: [source('./locale/LocaleDemo.tsx'), source('../router.tsx')],
    Demo: LocaleDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sources: [
      source('./nodes/contentNodes.content.ts'),
      source('./nodes/ContentNodesResults.tsx'),
      source('./nodes/public/ContentNodesPlayground.tsx'),
    ],
    Demo: ContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sources: [
      source('./markdown/markdownCard.content.ts'),
      source('./markdown/MarkdownDemo.tsx'),
    ],
    Demo: MarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sources: [
      source('./html/htmlCard.content.ts'),
      source('./html/HtmlDemo.tsx'),
      source('./html/htmlComponents.ts'),
    ],
    Demo: HtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sources: [
      source('./formatting/FormattingRows.tsx'),
      source('./formatting/public/FormattingPlayground.tsx'),
    ],
    Demo: FormattingDemo,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sources: [
      source('./variants/hero.content.ts'),
      source('./variants/hero.promo.content.ts'),
      source('./variants/product.headphones.content.ts'),
      source('./variants/VariantsDemo.tsx'),
    ],
    Demo: VariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sources: [
      source('./collections/changelog.v3-0.content.ts'),
      source('./collections/CollectionsDemo.tsx'),
    ],
    Demo: CollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sources: [
      source('./importModes/importModeDynamic.content.ts'),
      source('./importModes/ImportModesDemo.tsx'),
    ],
    Demo: ImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sources: [
      source('./live/liveDemo.content.ts'),
      source('./live/LiveDemo.tsx'),
      source('./live/public/LiveMonitor.tsx'),
    ],
    Demo: LiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sources: [source('./editor/EditorDemo.tsx')],
    Demo: EditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sources: [
      source('./flags/FlagsDemo.tsx'),
      source('../../intlayer.config.ts'),
    ],
    Demo: FlagsDemo,
  },
  {
    id: 'experiments',
    docsPath: 'doc/concept/ab-testing',
    sources: [
      source('./experiments/experimentCta.urgent.content.ts'),
      source('./experiments/ExperimentsDemo.tsx'),
    ],
    Demo: ExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sources: [
      source('./analytics/AnalyticsDemo.tsx'),
      source('./analytics/public/VisitLog.tsx'),
    ],
    Demo: AnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sources: [
      source('./database/reads.ts'),
      source('./database/DatabaseDemo.tsx'),
      source('../../intlayer.config.ts'),
    ],
    Demo: DatabaseDemo,
  },
  {
    id: 'contentFiles',
    docsPath: 'doc/concept/content-rules',
    sources: [
      source('./contentFiles/perLocale.fr.content.ts'),
      source('./contentFiles/guide.en.content.md'),
      source('./contentFiles/schemaProfile.content.ts'),
      source('./contentFiles/ContentFilesDemo.tsx'),
    ],
    Demo: ContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sources: [
      source('./compat/CompatRows.tsx'),
      source('./compat/public/CompatPlayground.tsx'),
      source('./compat/i18n.ts'),
      source('./compat/compatDemoI18next.content.ts'),
    ],
    Demo: CompatDemo,
  },
];
