import { CodeBlock, type CodeBlockProps } from '@intlayer/design-system/ide';
import { cn } from '@intlayer/design-system/utils';
import type { ComponentProps, FC, ReactNode } from 'react';

/** Languages highlighted in the sheet. Any other name shows plain text. */
const HIGHLIGHTED_LANGUAGES: Record<string, CodeBlockProps['lang']> = {
  js: 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  tsx: 'tsx',
  json: 'json',
  bash: 'bash',
};

type HeadingLevel = 1 | 2 | 3;

const HEADING_STYLES: Record<HeadingLevel, string> = {
  1: 'mb-5 text-3xl leading-tight font-medium text-balance text-foreground md:text-4xl',
  2: 'mt-10 mb-3 text-2xl leading-snug font-medium text-foreground',
  3: 'mt-8 mb-2 text-xl leading-snug font-medium text-foreground',
};

/**
 * Title of a sample page, two levels down: the landing page keeps a single
 * `h1`. Drops the `id` the renderer adds.
 */
const createHeading = (level: HeadingLevel) => {
  const Heading = `h${(level + 2) as 3 | 4 | 5}` as const;

  return ({ children }: { children?: ReactNode }) => (
    <Heading className={HEADING_STYLES[level]}>{children}</Heading>
  );
};

/** Inline code, or the text of a block handled by {@link Preformatted}. */
const Code: FC<ComponentProps<'code'>> = ({ className, children }) => {
  const language = className?.replace(/^lang(?:uage)?-/, '');

  if (language === undefined) {
    return (
      <code
        dir="ltr"
        className="rounded-md bg-text/5 px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
      >
        {children}
      </code>
    );
  }

  const code = String(children ?? '').replace(/\n$/, '');
  const highlightedLanguage = Object.hasOwn(HIGHLIGHTED_LANGUAGES, language)
    ? HIGHLIGHTED_LANGUAGES[language]
    : undefined;

  return highlightedLanguage ? (
    <CodeBlock lang={highlightedLanguage} className="text-sm">
      {code}
    </CodeBlock>
  ) : (
    <code className="font-mono text-sm whitespace-pre">{code}</code>
  );
};

/** Elements of a well-set page, shared by the sheet and the margin notes. */
export const DOCUMENT_COMPONENTS = {
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  p: ({ children }: ComponentProps<'p'>) => (
    <p className="my-4 text-base leading-7 text-muted-foreground">{children}</p>
  ),
  strong: ({ children }: ComponentProps<'strong'>) => (
    <strong className="font-medium text-foreground">{children}</strong>
  ),
  a: ({ href, children }: ComponentProps<'a'>) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer nofollow"
      className="text-foreground underline underline-offset-4"
    >
      {children}
    </a>
  ),
  ul: ({ children }: ComponentProps<'ul'>) => (
    <ul className="my-5 flex list-disc flex-col gap-2 ps-5 text-base leading-7 text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }: ComponentProps<'ol'>) => (
    <ol className="my-5 flex list-decimal flex-col gap-2 ps-5 text-base leading-7 text-muted-foreground marker:text-foreground">
      {children}
    </ol>
  ),
  blockquote: ({ children }: ComponentProps<'blockquote'>) => (
    <blockquote className="my-6 border-s-2 border-text! ps-5 text-lg leading-8 text-foreground [&_p]:my-0 [&_p]:text-inherit">
      {children}
    </blockquote>
  ),
  table: ({ children }: ComponentProps<'table'>) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm leading-6">
        {children}
      </table>
    </div>
  ),
  th: ({ children, style }: ComponentProps<'th'>) => (
    <th
      style={style}
      className="border-b border-text/30 py-2 pe-4 text-start font-medium text-foreground last:pe-0"
    >
      {children}
    </th>
  ),
  td: ({ children, style }: ComponentProps<'td'>) => (
    <td
      style={style}
      className="border-b border-text/10 py-2 pe-4 text-muted-foreground tabular-nums last:pe-0"
    >
      {children}
    </td>
  ),
  pre: ({ children, className }: ComponentProps<'pre'>) => (
    <pre
      dir="ltr"
      className={cn(
        'my-6 overflow-x-auto rounded-xl border border-text/10 px-4 py-3 text-sm',
        className
      )}
    >
      {children}
    </pre>
  ),
  code: Code,
  hr: () => <hr className="my-8 border-text/10" />,
};
