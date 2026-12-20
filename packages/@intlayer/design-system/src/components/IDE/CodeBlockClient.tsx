import { cn } from '@utils/cn';
import {
  type FC,
  type HTMLAttributes,
  lazy,
  type ReactNode,
  Suspense,
} from 'react';
import { ScrollFade } from '../ScrollFade';
import type { CodeLanguage } from './shikiLanguages';

export type { CodeLanguage } from './shikiLanguages';

export const CodeDefault: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="max-w-full min-w-0 overflow-x-auto">
    <pre className="max-w-full min-w-0 [scrollbar-width:none] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <code>
        {typeof children === 'string'
          ? children.split('\n').map((line, index) => (
              <span
                className="line block w-full"
                key={`line-${index}-${line.slice(0, 10)}`}
              >
                {line}
              </span>
            ))
          : children}
      </code>
    </pre>
  </div>
);

/** Wrapper styles shared by the pre-highlighted and the runtime Shiki output. */
export const shikiWrapperClassName =
  '[&_pre.shiki]:!bg-transparent min-w-0 max-w-full overflow-auto bg-transparent [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&_pre.shiki]:max-w-full [&_pre.shiki]:overflow-x-auto [&_pre::-webkit-scrollbar]:hidden [&_pre]:[-ms-overflow-style:none] [&_pre]:[scrollbar-width:none]';

/**
 * Renders markup produced by Shiki ahead of time (at build/prerender).
 *
 * Both server and client render the exact same string, so hydration is a no-op
 * and the Shiki engine — a ~600 KB WASM bundle plus one grammar per language —
 * never reaches the browser.
 */
export const CodeHighlighted: FC<{ html: string }> = ({ html }) => (
  <div className={shikiWrapperClassName}>
    <div
      // oxlint-disable-next-line react/no-danger -- Shiki generates safe HTML for code highlighting
      dangerouslySetInnerHTML={{ __html: html }}
    />
  </div>
);

// Lazy load the Shiki component
const CodeBlockShiki = lazy(() =>
  import('./CodeBlockShiki').then((mod) => ({
    default: mod.CodeBlockShiki,
  }))
);

export type CodeBlockProps = {
  children: React.ReactNode;
  lang: CodeLanguage;
  /**
   * Markup produced by Shiki ahead of time. When present the block renders it
   * as-is and no highlighting runs in the browser.
   */
  highlightedHtml?: string;
  isEditable?: boolean;
  /**
   * Whether to invert syntax highlighting colors relative to the current theme.
   * Useful when CodeBlock is rendered on an inverted background (such as `bg-text`).
   */
  isInverse?: boolean;
  /** Alias for `isInverse`. */
  isInverseColor?: boolean;
  /** Alias for `isInverse`. */
  inverse?: boolean;
  /** Force explicit dark or light mode syntax colors instead of theme-based colors. */
  isDarkMode?: boolean;
  onChange?: (content: string) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>;

export const CodeBlock: FC<CodeBlockProps> = ({
  className,
  onChange,
  isEditable,
  isInverse = false,
  isInverseColor,
  inverse,
  isDarkMode,
  children,
  lang,
  highlightedHtml,
  ...props
}) => {
  const isInverted = isInverse || isInverseColor || inverse;

  return (
    <ScrollFade
      orientation="horizontal"
      className={cn(
        'flex w-full max-w-full min-w-0',
        isInverted && 'shiki-inverse text-text-opposite',
        isDarkMode === true && 'shiki-dark',
        isDarkMode === false && 'shiki-light',
        className
      )}
      data-inverse={isInverted ? 'true' : undefined}
      data-shiki-theme={
        isDarkMode === true
          ? 'dark'
          : isDarkMode === false
            ? 'light'
            : undefined
      }
      {...props}
    >
      {highlightedHtml ? (
        <CodeHighlighted html={highlightedHtml} />
      ) : (
        <Suspense fallback={<CodeDefault>{children}</CodeDefault>}>
          <CodeBlockShiki lang={lang}>{children}</CodeBlockShiki>
        </Suspense>
      )}
    </ScrollFade>
  );
};
