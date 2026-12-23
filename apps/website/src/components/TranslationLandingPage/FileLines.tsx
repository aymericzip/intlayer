import { cn } from '@intlayer/design-system/utils';
import { type FC, useMemo } from 'react';
import { HighlightedTokens } from '~/components/ProductLanding/highlight/HighlightedCode';
import { sliceLine } from '~/components/ProductLanding/highlight/highlightedLine';
import {
  type HighlightLanguage,
  useHighlightedLines,
} from '~/components/ProductLanding/highlight/useHighlightedLines';
import { ACTIVE_LINE, ACTIVE_LINE_TRANSITION } from './activeLine';
import type { TargetLocale } from './bookingSample';
import { type FileLine, getFileLineText, groupFiles } from './translationRun';

/** Opens the object the first line of a TypeScript sample belongs to. */
const TYPESCRIPT_CONTEXT = 'const dictionary = {';

const getFileLanguage = (path: string): HighlightLanguage => {
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.md')) return 'markdown';
  return 'ts';
};

type SampleFileProps = {
  path: string;
  lines: readonly FileLine[];
  /** Keys of the lines the run has not written yet. */
  hiddenKeys: ReadonlySet<string>;
  activeLocale?: TargetLocale;
};

const SampleFile: FC<SampleFileProps> = ({
  path,
  lines,
  hiddenKeys,
  activeLocale,
}) => {
  const language = getFileLanguage(path);
  const context = language === 'ts' ? [TYPESCRIPT_CONTEXT] : [];
  const { elementRef, highlightedLines } = useHighlightedLines<HTMLDivElement>(
    [...context, ...lines.map(getFileLineText)].join('\n'),
    language
  );

  return lines.map((line, index) => {
    const text = getFileLineText(line);
    const tokens = highlightedLines?.[index + context.length] ?? [
      { content: text },
    ];
    const valueStart = line.before.length;
    const valueEnd = valueStart + (line.value?.length ?? 0);

    return (
      <div
        key={line.key}
        ref={index === 0 ? elementRef : undefined}
        className={cn(
          ACTIVE_LINE_TRANSITION,
          hiddenKeys.has(line.key)
            ? 'opacity-0'
            : line.locale && line.locale === activeLocale && ACTIVE_LINE
        )}
      >
        <HighlightedTokens tokens={sliceLine(tokens, 0, valueStart)} />
        {line.value && (
          <bdi>
            <HighlightedTokens
              tokens={sliceLine(tokens, valueStart, valueEnd)}
            />
          </bdi>
        )}
        <HighlightedTokens tokens={sliceLine(tokens, valueEnd, text.length)} />
      </div>
    );
  });
};

type FileLinesProps = {
  lines: readonly FileLine[];
  /** Keys of the lines written so far; the others keep their place. */
  writtenKeys: readonly string[];
  /** Language whose lines are lit. */
  activeLocale?: TargetLocale;
};

/** Files filled in line by line, coloured like in an editor. */
export const FileLines: FC<FileLinesProps> = ({
  lines,
  writtenKeys,
  activeLocale,
}) => {
  const files = useMemo(() => groupFiles(lines), [lines]);
  const hiddenKeys = new Set(
    lines
      .filter(({ key, isWritten }) => isWritten && !writtenKeys.includes(key))
      .map(({ key }) => key)
  );

  return (
    <div
      dir="ltr"
      className="shiki flex flex-col gap-6 text-left font-mono text-xs leading-6 whitespace-pre-wrap md:text-[13px]"
    >
      {files.map((file) => (
        <div key={file.path}>
          <div className="mb-2 text-foreground">{file.path}</div>
          <SampleFile
            {...file}
            hiddenKeys={hiddenKeys}
            activeLocale={activeLocale}
          />
        </div>
      ))}
    </div>
  );
};
