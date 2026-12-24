import { Container } from '@intlayer/design-system/container';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useEffect, useRef } from 'react';
import { SquareGlyph } from './SquareGlyph';
import type { SquareGlyphName } from './squareGlyph.utils';

type AuthPanelProps = {
  glyph: SquareGlyphName;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Secondary action, under the card. */
  footer?: ReactNode;
  size?: 'md' | 'lg';
  /**
   * Moves the focus to the title: for the panels that replace a form without
   * a navigation, so that screen readers announce the new state.
   */
  isTitleFocused?: boolean;
};

/** One state of an authentication flow: its title, then a card to act on it. */
export const AuthPanel: FC<AuthPanelProps> = ({
  glyph,
  title,
  description,
  children,
  footer,
  size = 'md',
  isTitleFocused = false,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isTitleFocused) titleRef.current?.focus();
  }, [isTitleFocused]);

  return (
    <section
      className={cn(
        'flex w-full flex-col items-center gap-8',
        size === 'md' ? 'max-w-md' : 'max-w-2xl'
      )}
    >
      <header className="flex flex-col items-center gap-4 text-center">
        <SquareGlyph name={glyph} />
        <h1
          ref={titleRef}
          tabIndex={isTitleFocused ? -1 : undefined}
          className="mt-2 text-4xl leading-tight font-medium tracking-[-0.035em] text-balance [word-break:auto-phrase] text-text outline-none"
        >
          {title}
        </h1>
        {description && (
          <p className="max-w-md leading-relaxed text-pretty text-neutral">
            {description}
          </p>
        )}
      </header>
      {children && (
        <Container
          roundedSize="4xl"
          border
          borderColor="neutral"
          className="w-full gap-5 p-5 md:p-7"
        >
          {children}
        </Container>
      )}
      {footer && (
        <footer className="flex flex-wrap items-center justify-center gap-x-1 text-sm text-neutral">
          {footer}
        </footer>
      )}
    </section>
  );
};
