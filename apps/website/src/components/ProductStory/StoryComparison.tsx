import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { Reveal } from '~/components/ProductLanding/motion';
import { ComparisonPanel } from './ComparisonPanel';
import {
  COMPARISON_CELL,
  COMPARISON_INTLAYER_CELL,
  COMPARISON_INTLAYER_HEADER,
} from './comparisonStyles';

export type StoryComparisonRow = {
  key: string;
  topic: ReactNode;
  intlayer: ReactNode;
  others: ReactNode;
  /** Info button beside the Intlayer value, opening the full explanation. */
  detail: ReactNode;
  /** Point where the others do better: their value gets the emphasis. */
  isLimitation?: boolean;
};

type StoryComparisonProps = {
  title: ReactNode;
  headers: Pick<StoryComparisonRow, 'topic' | 'intlayer' | 'others'>;
  rows: readonly StoryComparisonRow[];
};

/**
 * Comparison where the Intlayer column stands out as a raised
 * panel. Phones move the topic above its two values.
 */
export const StoryComparison: FC<StoryComparisonProps> = ({
  title,
  headers,
  rows,
}) => (
  <section className="border-b border-neutral px-4 py-16 sm:px-6 md:px-12 md:py-24">
    <Reveal>
      <h2 className="mx-auto max-w-2xl text-center text-3xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-4xl">
        {title}
      </h2>
    </Reveal>

    <Reveal className="relative mx-auto mt-8 max-w-4xl md:mt-12">
      <ComparisonPanel className="start-0 w-1/2 md:start-[28%] md:w-[36%]" />
      <table className="relative w-full table-fixed border-separate border-spacing-0 text-start text-sm leading-snug md:text-base">
        <thead>
          <tr className="text-sm">
            <th
              scope="col"
              className="w-0 p-0 text-start font-normal text-muted-foreground md:w-[28%]"
            >
              <span className="max-md:sr-only">{headers.topic}</span>
            </th>
            <th
              scope="col"
              className={cn(
                COMPARISON_INTLAYER_CELL,
                COMPARISON_INTLAYER_HEADER
              )}
            >
              {headers.intlayer}
            </th>
            <th
              scope="col"
              className="ps-4 text-start text-base font-bold text-foreground md:ps-6"
            >
              {headers.others}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(
            ({ key, topic, intlayer, others, detail, isLimitation }) => (
              <tr key={key}>
                <th
                  scope="row"
                  className={cn(
                    COMPARISON_CELL,
                    'text-start align-top text-sm leading-6 font-normal text-muted-foreground max-md:border-0 max-md:p-0 md:pe-4'
                  )}
                >
                  <span className="max-md:sr-only">{topic}</span>
                </th>
                <td
                  className={cn(
                    COMPARISON_CELL,
                    COMPARISON_INTLAYER_CELL,
                    'align-top',
                    isLimitation ? 'text-muted-foreground' : 'font-medium'
                  )}
                >
                  <span
                    aria-hidden
                    className="mb-1 block text-xs font-normal text-muted-foreground md:hidden"
                  >
                    {topic}
                  </span>
                  <span className="flex items-start justify-between gap-2">
                    <span>
                      <InlineCommands>{intlayer}</InlineCommands>
                    </span>
                    {detail}
                  </span>
                </td>
                <td
                  className={cn(
                    COMPARISON_CELL,
                    'ps-4 align-top max-md:pt-8.5 md:ps-6',
                    isLimitation
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  <InlineCommands>{others}</InlineCommands>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </Reveal>
  </section>
);
