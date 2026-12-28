'use client';

import { cn } from '@utils/cn';
import type { FC, HTMLAttributes, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Container } from '../Container';
import { ExpandCollapse } from '../ExpandCollapse';
import { CodeBlock } from './CodeBlockClient';
import { CodeBlockHighlight } from './CodeBlockHighlight';
import { CodeConditionalRender } from './CodeConditionalRenderer';
import type {
  CodeFormat,
  ContentDeclarationFormat,
  PackageManager,
} from './CodeContext';
import { useCodeContext } from './CodeContext';
import { CodeFormatSelector } from './CodeFormatSelector';
import { ContentDeclarationFormatSelector } from './ContentDeclarationFormatSelector';
import { CopyCode } from './CopyCode';
import { PackageManagerSelector } from './PackageManagerSelector';
import type { CodeLanguage } from './shikiLanguages';

export type CodeCompAttributes = {
  fileName?: string;
  packageManager?: PackageManager;
  /** Single format, a JSON-array string, or an array of formats. */
  codeFormat?: CodeFormat | string | string[];
  contentDeclarationFormat?: ContentDeclarationFormat | string | string[];
};

type CodeCompProps = {
  children: ReactNode;
  fileName?: string;
  language: CodeLanguage;
  /**
   * Markup for `children`, highlighted by Shiki ahead of time. When present the
   * block paints straight from it and the highlighter is never downloaded —
   * except when the reader switches the block to a non-TypeScript format.
   */
  highlightedHtml?: string;
  showHeader?: boolean;
  showLineNumbers?: boolean;
  isRollable?: boolean;
} & CodeCompAttributes &
  HTMLAttributes<HTMLDivElement>;

const MIN_HEIGHT = 700;

/** Languages that use JSX syntax — CommonJS doesn't make sense for these. */
const JSX_LANGUAGES = new Set(['tsx', 'jsx']);

const CODE_FORMATS: readonly string[] = [
  'typescript',
  'commonjs',
  'esm',
] satisfies CodeFormat[];

/** Whether a format is one the code transformer handles (not `json`). */
const isCodeFormat = (format: string): format is CodeFormat =>
  CODE_FORMATS.includes(format);

/**
 * Parse a codeFormat prop that may be a single value, a JSON-array string, or
 * already an array. Formats are kept as written (content declarations also
 * list `json`); `isCodeFormat` narrows them.
 */
const parseFormats = (raw: unknown): string[] | undefined => {
  if (Array.isArray(raw)) return raw.map(String);
  // Markdown turns a value-less attribute into `true`; ignore non-strings.
  if (typeof raw !== 'string' || raw === '') return undefined;
  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      /* ignore */
    }
  }
  return [raw];
};

export const Code: FC<CodeCompProps> = ({
  children,
  language,
  highlightedHtml,
  showHeader = true,
  showLineNumbers = true,
  className,
  fileName,
  packageManager,
  codeFormat: rawCodeFormat,
  contentDeclarationFormat: rawContentDeclarationFormat,
  isRollable = true,
  lang, // Destructure html lang prop to prevent passing invalid BCP-47 language tag to Code component
  ...props
}) => {
  const {
    codeFormat: selectedCodeFormat,
    contentDeclarationFormat: selectedContentDeclarationFormat,
  } = useCodeContext();

  // Parse whichever attribute is present as an array of formats.
  const codeFormats = useMemo(
    () => parseFormats(rawCodeFormat),
    [rawCodeFormat]
  );
  const contentFormats = useMemo(
    () => parseFormats(rawContentDeclarationFormat),
    [rawContentDeclarationFormat]
  );

  // A block is "multi-format" when it has multiple formats including TypeScript
  // (the canonical source). Such blocks transform at runtime.
  const isMultiCodeFormat =
    codeFormats !== undefined &&
    codeFormats.length > 1 &&
    codeFormats.includes('typescript');

  const isMultiContentFormat =
    contentFormats !== undefined &&
    contentFormats.length > 1 &&
    contentFormats.includes('typescript');

  const isMultiFormat = isMultiCodeFormat || isMultiContentFormat;

  // Determine which context format drives this block's selection.
  // content declaration blocks use selectedContentDeclarationFormat;
  // regular code blocks use selectedCodeFormat.
  const selectedFormat: CodeFormat = isMultiContentFormat
    ? (selectedContentDeclarationFormat as CodeFormat)
    : selectedCodeFormat;

  // The formats actually relevant for transformation (no 'json', no 'commonjs' for JSX).
  const effectiveFormats = useMemo((): CodeFormat[] | undefined => {
    const base = isMultiContentFormat ? contentFormats : codeFormats;
    if (!base) return undefined;
    const formats: CodeFormat[] = base.filter(isCodeFormat);
    return JSX_LANGUAGES.has(language as string)
      ? formats.filter((format) => format !== 'commonjs')
      : formats;
  }, [isMultiContentFormat, contentFormats, codeFormats, language]);

  // When the globally-selected format isn't valid for this block
  // (e.g. CJS selected but this is a JSX file), fall back to the last valid one.
  const resolvedFormat: Exclude<CodeFormat, 'json'> = useMemo(() => {
    if (!effectiveFormats || effectiveFormats.includes(selectedFormat)) {
      return selectedFormat as Exclude<CodeFormat, 'json'>;
    }
    return (effectiveFormats[effectiveFormats.length - 1] ??
      'typescript') as Exclude<CodeFormat, 'json'>;
  }, [effectiveFormats, selectedFormat]);

  // ── Async filename derivation (dynamic import of transformer) ──────────────
  // We derive the displayed fileName so the header updates when format changes.
  // deriveFileName is tiny but it lives inside codeTransformer, which is only
  // imported when actually needed (non-TypeScript selection).
  const isTransformed = isMultiFormat && resolvedFormat !== 'typescript';
  const [transformedFileName, setTransformedFileName] = useState<string>();
  const displayedFileName =
    isTransformed && fileName ? (transformedFileName ?? fileName) : fileName;

  useEffect(() => {
    if (!isTransformed || !fileName) return;

    let cancelled = false;
    (async () => {
      const { deriveFileName } = await import('./codeTransformer');
      if (!cancelled)
        setTransformedFileName(deriveFileName(fileName, resolvedFormat));
    })();
    return () => {
      cancelled = true;
    };
  }, [fileName, isTransformed, resolvedFormat]);

  // ── Async copy text (transformed code for CopyCode) ───────────────────────
  const rawCode = useMemo(() => {
    const code = Array.isArray(children) ? children.join('') : String(children);
    return code.endsWith('\n') ? code.slice(0, -1) : code;
  }, [children]);

  const [transformedCode, setTransformedCode] = useState<string>();
  const copyCode = isTransformed ? (transformedCode ?? rawCode) : rawCode;

  useEffect(() => {
    if (!isTransformed) return;

    let cancelled = false;
    (async () => {
      const { transformCode } = await import('./codeTransformer');
      if (!cancelled)
        setTransformedCode(transformCode(rawCode, resolvedFormat));
    })();
    return () => {
      cancelled = true;
    };
  }, [rawCode, isTransformed, resolvedFormat]);

  const hadSelectInHeader =
    packageManager || rawCodeFormat || rawContentDeclarationFormat;

  return (
    <CodeConditionalRender
      packageManager={packageManager}
      codeFormat={rawCodeFormat as string | undefined}
      contentDeclarationFormat={
        rawContentDeclarationFormat as string | undefined
      }
    >
      <Container
        className={cn(
          'relative max-w-full min-w-0 text-sm leading-6',
          showLineNumbers && 'with-line-number ms-0',
          className
        )}
        transparency="lg"
        // Code reads left-to-right even inside right-to-left locales
        dir="ltr"
        {...props}
      >
        {showHeader && (
          <>
            <div className="grid w-full grid-cols-[1fr_auto] items-center justify-between rounded-t-lg border-b bg-card/50 py-1.5 ps-4 pe-12 text-xs text-muted-foreground [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-t-xl">
              <span className="truncate">{displayedFileName ?? language}</span>
              <div className="flex items-center gap-2">
                {packageManager && <PackageManagerSelector />}
                {rawCodeFormat && (
                  <CodeFormatSelector availableFormats={effectiveFormats} />
                )}
                {rawContentDeclarationFormat && (
                  <ContentDeclarationFormatSelector />
                )}
              </div>
            </div>
            <div className="sticky top-46 z-20">
              <div
                className={cn(
                  'absolute inset-e-2 bottom-0 flex h-7 items-center',
                  hadSelectInHeader && 'h-11'
                )}
              >
                <CopyCode code={copyCode} />
              </div>
            </div>
          </>
        )}
        <ExpandCollapse
          minHeight={MIN_HEIGHT}
          isRollable={isRollable}
          className="max-w-full min-w-0 overflow-x-auto p-2"
        >
          {isMultiFormat ? (
            /*
             * Multi-format: CodeBlockHighlight manages both the transformation
             * (dynamic import of codeTransformer) and the Shiki highlighting in
             * a single useEffect. The previous highlighted output stays visible
             * while the new one loads — no white-text flash.
             */
            <CodeBlockHighlight
              originalLang={language}
              targetFormat={resolvedFormat}
              initialHtml={highlightedHtml}
            >
              {rawCode}
            </CodeBlockHighlight>
          ) : (
            /*
             * Single-format: paint the pre-highlighted markup when it was
             * supplied, otherwise fall back to the Suspense-based async Shiki
             * renderer.
             */
            <CodeBlock lang={language} highlightedHtml={highlightedHtml}>
              {rawCode}
            </CodeBlock>
          )}
        </ExpandCollapse>
      </Container>
    </CodeConditionalRender>
  );
};
