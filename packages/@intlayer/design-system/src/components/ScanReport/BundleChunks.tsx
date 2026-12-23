import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Container } from '../Container';
import { getBundleSummary } from './scanResult';
import type { ScanChecks } from './types';

/** Share of unused text above which a chunk is worth fixing, in percent. */
const MAX_UNUSED_PERCENT = 30;

const NUMBER_CLASS_NAME = 'px-3 py-2 text-end tabular-nums whitespace-nowrap';

/** JavaScript files that hold translated text, with the share never shown. */
export const BundleChunks: FC<{ checks: ScanChecks }> = ({ checks }) => {
  const { bundleContentLabels } = useIntlayer('analyzer-results');
  const { chunkTable } = bundleContentLabels.summary;
  const chunks = getBundleSummary(checks)?.chunks ?? [];

  if (chunks.length === 0) return null;

  return (
    <div className="mt-3 flex flex-col gap-4">
      <Container
        roundedSize="xl"
        border
        borderColor="neutral"
        background="none"
        className="overflow-x-auto"
      >
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-start font-medium">
                {chunkTable.file}
              </th>
              <th className={cn(NUMBER_CLASS_NAME, 'font-medium')}>
                {chunkTable.textContentSize}
              </th>
              <th className={cn(NUMBER_CLASS_NAME, 'font-medium')}>
                {chunkTable.unusedContent}
              </th>
              <th className={cn(NUMBER_CLASS_NAME, 'font-medium')}>
                {chunkTable.unusedPercent}
              </th>
            </tr>
          </thead>
          <tbody>
            {chunks.map((chunk) => (
              <tr key={chunk.url} className="border-t border-text/8">
                <td className="max-w-56 px-3 py-2">
                  <a
                    href={chunk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="block truncate font-mono text-xs text-text hover:underline"
                  >
                    {chunk.filename}
                  </a>
                  <span className="text-xs text-muted-foreground">
                    {chunk.isMain ? chunkTable.main : chunkTable.lazy}
                  </span>
                </td>
                <td dir="ltr" className={NUMBER_CLASS_NAME}>
                  {chunk.totalLocaleSize}
                </td>
                <td dir="ltr" className={NUMBER_CLASS_NAME}>
                  {chunk.unusedLocaleSize}
                </td>
                <td
                  dir="ltr"
                  className={cn(
                    NUMBER_CLASS_NAME,
                    'font-medium',
                    Number.parseFloat(chunk.unusedPercent) > MAX_UNUSED_PERCENT
                      ? 'text-error'
                      : 'text-success'
                  )}
                >
                  {chunk.unusedPercent}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Container>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {bundleContentLabels.impactDescription}
      </p>
    </div>
  );
};
