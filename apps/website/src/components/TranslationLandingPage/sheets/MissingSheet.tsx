import { Button } from '@intlayer/design-system/button';
import { X } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { getHTMLTextDir } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { NATIVE_NAMES } from '../bookingSample';
import {
  type FillMode,
  getCellId,
  getSentTexts,
  INITIAL_MISSING_CELLS,
  TABLE_LOCALES,
  TABLE_TEXTS,
} from '../missingTranslations';
import { Sheet } from './Sheet';

/** Table of translations: the empty cells are what the command sends. */
export const MissingSheet: FC = () => {
  const { missing: content } = useIntlayer('translate-story');
  const [missingCells, setMissingCells] = useState(INITIAL_MISSING_CELLS);
  const [mode, setMode] = useState<FillMode>('complete');

  const requests = TABLE_LOCALES.map((locale) => ({
    locale,
    texts: getSentTexts(locale, missingCells, mode),
  })).filter(({ texts }) => Object.keys(texts).length > 0);
  const sentCount = requests.reduce(
    (count, { texts }) => count + Object.keys(texts).length,
    0
  );

  return (
    <Sheet title={content.title} description={content.description}>
      <div className="grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-6">
        <div className="min-w-0 lg:col-span-8">
          <table className="w-full table-fixed text-start text-sm md:text-lg">
            <thead>
              <tr className="text-sm text-muted-foreground">
                {(['en', ...TABLE_LOCALES] as const).map((locale) => (
                  <th
                    key={locale}
                    scope="col"
                    lang={locale}
                    className="pe-3 pb-3 text-start font-normal"
                  >
                    {NATIVE_NAMES[locale]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE_TEXTS.map(({ key, values }) => (
                <tr key={key} className="border-t border-text/10">
                  <th
                    scope="row"
                    lang="en"
                    className="py-3 pe-3 text-start align-top font-normal text-muted-foreground"
                  >
                    <bdi dir="ltr">{values.en}</bdi>
                  </th>
                  {TABLE_LOCALES.map((locale) => {
                    const cellId = getCellId(key, locale);
                    const isMissing = missingCells.includes(cellId);

                    return (
                      <td key={locale} className="h-16 py-3 pe-3 align-top">
                        {isMissing ? (
                          <span className="text-muted-foreground italic">
                            {content.missingCell}
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`${content.remove.value}: ${values[locale]}`}
                            onClick={() =>
                              setMissingCells((cells) => [...cells, cellId])
                            }
                            className="group/cell flex w-full cursor-pointer items-start justify-between gap-2 rounded-sm text-start text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
                          >
                            <span lang={locale} dir={getHTMLTextDir(locale)}>
                              {values[locale]}
                            </span>
                            <X
                              aria-hidden
                              className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover/cell:text-foreground"
                            />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex min-w-0 flex-col items-start gap-5 max-lg:border-t max-lg:border-text/15 max-lg:pt-6 lg:col-span-4 lg:row-span-2">
          <p aria-live="polite" className="flex items-end gap-3 lg:gap-4">
            <span className="text-6xl leading-none font-medium text-foreground tabular-nums lg:text-9xl">
              {sentCount}
            </span>
            <span className="text-sm leading-snug text-muted-foreground max-lg:pb-1 lg:max-w-28 lg:pb-2">
              {sentCount === 0 ? content.nothing : content.sentCount}
            </span>
          </p>
          <SwitchSelector<FillMode>
            aria-label={content.mode.value}
            size="sm"
            value={mode}
            onChange={setMode}
            className="font-mono"
            choices={[
              {
                content: <bdi dir="ltr">--mode complete</bdi>,
                value: 'complete',
              },
              { content: <bdi dir="ltr">--mode review</bdi>, value: 'review' },
            ]}
          />
          <Button
            type="button"
            color="text"
            roundedSize="full"
            label={content.run.value}
            disabled={sentCount === 0}
            onClick={() => {
              setMissingCells([]);
              setMode('complete');
            }}
            className="max-sm:w-full"
          >
            {content.run}
          </Button>
          <div
            dir="ltr"
            className="min-h-28 w-full text-left font-mono text-xs leading-6 text-muted-foreground lg:min-h-60"
          >
            {requests.map(({ locale, texts }) => (
              <div key={locale} className="mb-2">
                <span className="text-foreground">en → {locale}</span>
                {Object.entries(texts).map(([position, text]) => (
                  <div key={position} className="truncate">
                    {`"${position}": "${text}"`}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground lg:col-span-8">
          {content.note}
        </p>
      </div>
    </Sheet>
  );
};
