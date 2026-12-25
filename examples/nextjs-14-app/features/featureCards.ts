import type { FC } from 'react';
import type { FeatureCardId } from '../components/ui/FeatureCard';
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
import { ServerClientDemo } from './serverClient/ServerClientDemo';
import { VariantsDemo } from './variants/VariantsDemo';

/** A card of the page: its frame and the demo it shows. */
export type FeatureCardDefinition = {
  id: FeatureCardId;
  /** Path of the documentation page on intlayer.org. */
  docsPath: string;
  /** Files shown in the code tab, relative to the project root. */
  sourcePaths: readonly string[];
  Demo: FC;
};

/** Every card, in the order of the page. */
export const featureCards: readonly FeatureCardDefinition[] = [
  {
    id: 'locale',
    docsPath: 'doc/locale-mapper',
    sourcePaths: [
      'features/locale/LocaleDemo.tsx',
      'middleware.tsx',
      'app/[locale]/layout.tsx',
    ],
    Demo: LocaleDemo,
  },
  {
    id: 'serverClient',
    docsPath: 'doc/environment/nextjs/14',
    sourcePaths: [
      'features/serverClient/ServerPanel.tsx',
      'features/serverClient/ClientPanel.tsx',
      'features/serverClient/serverClientDemo.content.ts',
      'app/[locale]/layout.tsx',
    ],
    Demo: ServerClientDemo,
  },
  {
    id: 'nodes',
    docsPath: 'doc/concept/content',
    sourcePaths: [
      'features/nodes/contentNodes.content.ts',
      'features/nodes/ContentNodesDemo.tsx',
    ],
    Demo: ContentNodesDemo,
  },
  {
    id: 'markdown',
    docsPath: 'doc/concept/content/markdown',
    sourcePaths: [
      'features/markdown/markdownCard.content.ts',
      'features/markdown/MarkdownDemo.tsx',
    ],
    Demo: MarkdownDemo,
  },
  {
    id: 'html',
    docsPath: 'doc/concept/content/html',
    sourcePaths: [
      'features/html/htmlCard.content.ts',
      'features/html/HtmlDemo.tsx',
    ],
    Demo: HtmlDemo,
  },
  {
    id: 'formatting',
    docsPath: 'doc/formatters',
    sourcePaths: ['features/formatting/FormattingDemo.tsx'],
    Demo: FormattingDemo,
  },
  {
    id: 'variants',
    docsPath: 'doc/concept/variants',
    sourcePaths: [
      'features/variants/hero.content.ts',
      'features/variants/hero.promo.content.ts',
      'features/variants/product.headphones.content.ts',
      'features/variants/VariantsDemo.tsx',
    ],
    Demo: VariantsDemo,
  },
  {
    id: 'collections',
    docsPath: 'doc/concept/collections',
    sourcePaths: [
      'features/collections/changelog.v3-0.content.ts',
      'features/collections/CollectionsDemo.tsx',
    ],
    Demo: CollectionsDemo,
  },
  {
    id: 'importModes',
    docsPath: 'doc/concept/bundle-optimization',
    sourcePaths: [
      'features/importModes/importModeDynamic.content.ts',
      'features/importModes/ImportModesDemo.tsx',
    ],
    Demo: ImportModesDemo,
  },
  {
    id: 'live',
    docsPath: 'doc/concept/live-sync',
    sourcePaths: [
      'features/live/liveDemo.content.ts',
      'features/live/LiveDemo.tsx',
    ],
    Demo: LiveDemo,
  },
  {
    id: 'editor',
    docsPath: 'doc/concept/editor',
    sourcePaths: ['features/editor/EditorDemo.tsx'],
    Demo: EditorDemo,
  },
  {
    id: 'flags',
    docsPath: 'doc/concept/feature-flags',
    sourcePaths: ['features/flags/FlagsDemo.tsx', 'intlayer.config.ts'],
    Demo: FlagsDemo,
  },
  {
    id: 'experiments',
    docsPath: 'doc/concept/ab-testing',
    sourcePaths: [
      'features/experiments/experimentCta.urgent.content.ts',
      'features/experiments/ExperimentsDemo.tsx',
    ],
    Demo: ExperimentsDemo,
  },
  {
    id: 'analytics',
    docsPath: 'doc/concept/analytics',
    sourcePaths: ['features/analytics/AnalyticsDemo.tsx'],
    Demo: AnalyticsDemo,
  },
  {
    id: 'database',
    docsPath: 'doc/concept/database',
    sourcePaths: [
      'features/database/reads.ts',
      'features/database/DatabaseDemo.tsx',
      'intlayer.config.ts',
    ],
    Demo: DatabaseDemo,
  },
  {
    id: 'contentFiles',
    docsPath: 'doc/concept/content-rules',
    sourcePaths: [
      'features/contentFiles/perLocale.fr.content.ts',
      'features/contentFiles/guide.en.content.md',
      'features/contentFiles/schemaProfile.content.ts',
      'features/contentFiles/ContentFilesDemo.tsx',
    ],
    Demo: ContentFilesDemo,
  },
  {
    id: 'compat',
    docsPath: 'doc/compatibility',
    sourcePaths: [
      'features/compat/NextIntlServerDemo.tsx',
      'features/compat/NextIntlClientDemo.tsx',
      'features/compat/compatDemo.content.ts',
      'features/compat/NextI18nextServerDemo.tsx',
      'features/compat/NextI18nextClientDemo.tsx',
      'features/compat/i18n.server.ts',
      'features/compat/compatDemoI18next.content.ts',
      'features/compat/ReactIntlDemo.tsx',
      'features/compat/LinguiDemo.tsx',
      'next.config.mjs',
    ],
    Demo: CompatDemo,
  },
];
