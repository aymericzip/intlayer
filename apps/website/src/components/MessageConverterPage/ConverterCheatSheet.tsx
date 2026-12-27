import {
  CircleCheck as CheckCircle2,
  FileText,
  Layers,
} from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ComparisonPanel } from '~/components/ProductStory/ComparisonPanel';
import {
  COMPARISON_CELL,
  COMPARISON_INTLAYER_CELL,
  COMPARISON_INTLAYER_HEADER,
} from '~/components/ProductStory/comparisonStyles';

type SyntaxRowConfig = {
  key:
    | 'simpleVariable'
    | 'cldrPlural'
    | 'exactMatchPlural'
    | 'selectGender'
    | 'numberPercent'
    | 'htmlRichText';
  icu: string;
  i18next: string;
  vue: string;
  intlayer: string;
};

const SYNTAX_CONFIGS: SyntaxRowConfig[] = [
  {
    key: 'simpleVariable',
    icu: 'Hello {name}!',
    i18next: 'Hello {{name}}!',
    vue: 'Hello {name}!',
    intlayer: 'Hello {{name}}!',
  },
  {
    key: 'cldrPlural',
    icu: '{count, plural, one {# item} other {# items}}',
    i18next: '{count, plural, one {# item} other {# items}}',
    vue: '1 item | {count} items',
    intlayer: "plural({ one: '{{count}} item', other: '{{count}} items' })",
  },
  {
    key: 'exactMatchPlural',
    icu: '{count, plural, =0 {No items} other {# items}}',
    i18next: '{count, plural, =0 {No items} other {# items}}',
    vue: 'No items | {count} items',
    intlayer: "enu({ '0': 'No items', fallback: '{{count}} items' })",
  },
  {
    key: 'selectGender',
    icu: '{gender, select, male {He} female {She} other {They}}',
    i18next: '{gender, select, male {He} female {She} other {They}}',
    vue: '{gender: {male: "He", female: "She"}}',
    intlayer: "gender({ male: 'He', female: 'She', fallback: 'They' })",
  },
  {
    key: 'numberPercent',
    icu: '{val, number, percent}',
    i18next: '{{val, percent}}',
    vue: "$n(val, 'percent')",
    intlayer: '{val, number, percent}',
  },
  {
    key: 'htmlRichText',
    icu: 'Read <strong>{doc}</strong>',
    i18next: 'Read <1>{{doc}}</1>',
    vue: '<i18n-t> or raw HTML',
    intlayer: "html('Read <strong>{{doc}}</strong>')",
  },
];

export const ConverterCheatSheet: FC = () => {
  const content = useIntlayer('message-converter-page');

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
          {content.cheatSheetTitle}
        </h2>
        <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
          {content.cheatSheetDescription}
        </p>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <div className="relative min-w-4xl">
          <ComparisonPanel className="end-0 w-[28%]" />
          <table className="relative w-full table-fixed border-separate border-spacing-0 text-start text-xs sm:text-sm">
            <thead>
              <tr className="font-medium text-foreground">
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheetColumns.feature}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheetColumns.icu}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheetColumns.i18next}
                </th>
                <th scope="col" className="py-3 pe-4 text-start">
                  {content.cheatSheetColumns.vue}
                </th>
                <th
                  scope="col"
                  className={cn(
                    'w-[28%]',
                    COMPARISON_INTLAYER_CELL,
                    COMPARISON_INTLAYER_HEADER
                  )}
                >
                  {content.cheatSheetColumns.intlayer}
                </th>
              </tr>
            </thead>
            <tbody>
              {SYNTAX_CONFIGS.map((row) => {
                const rowContent = content.cheatSheetRows[row.key];

                return (
                  <tr key={row.key}>
                    <td
                      className={cn(
                        COMPARISON_CELL,
                        'pe-4 align-top font-medium text-foreground'
                      )}
                    >
                      <div>{rowContent.feature}</div>
                      <div className="text-xs text-muted-foreground">
                        {rowContent.description}
                      </div>
                    </td>
                    <td
                      className={cn(
                        COMPARISON_CELL,
                        'pe-4 align-top font-mono text-xs text-muted-foreground'
                      )}
                    >
                      <code>{row.icu}</code>
                    </td>
                    <td
                      className={cn(
                        COMPARISON_CELL,
                        'pe-4 align-top font-mono text-xs text-muted-foreground'
                      )}
                    >
                      <code>{row.i18next}</code>
                    </td>
                    <td
                      className={cn(
                        COMPARISON_CELL,
                        'pe-4 align-top font-mono text-xs text-muted-foreground'
                      )}
                    >
                      <code>{row.vue}</code>
                    </td>
                    <td
                      className={cn(
                        COMPARISON_CELL,
                        COMPARISON_INTLAYER_CELL,
                        'align-top font-mono text-xs font-medium'
                      )}
                    >
                      <code>{row.intlayer}</code>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Advantages Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2.5 rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-foreground">
            <CheckCircle2 className="size-5" />
            <h4 className="text-sm font-semibold text-foreground">
              {content.advantages.typeSafeTitle}
            </h4>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {content.advantages.typeSafeDescription}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Layers className="size-5" />
            <h4 className="text-sm font-semibold text-foreground">
              {content.advantages.universalCompatTitle}
            </h4>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {content.advantages.universalCompatDescription}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-foreground">
            <FileText className="size-5" />
            <h4 className="text-sm font-semibold text-foreground">
              {content.advantages.visualCmsTitle}
            </h4>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {content.advantages.visualCmsDescription}
          </p>
        </div>
      </div>
    </div>
  );
};
