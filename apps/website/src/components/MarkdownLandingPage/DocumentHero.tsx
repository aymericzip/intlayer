import { Check } from '@intlayer/design-system/icons';
import { Website_Doc_Markdown_Path } from '@intlayer/design-system/routes';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type PropsWithChildren, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { Link } from '~/components/Link/Link';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { handleSectionLinkClick } from '~/components/ProductLanding/scrollToSection';
import { useReducedMotion } from '~/motion';

type DocumentView = 'rendered' | 'source';

type SyntaxProps = PropsWithChildren<{ isVisible: boolean }>;

/** Markdown marks, shown only when the page displays its source. */
const Syntax: FC<SyntaxProps> = ({ isVisible, children }) =>
  isVisible && (
    <span aria-hidden className="font-normal text-muted-foreground/70">
      {children}
    </span>
  );

type HeroLinkProps = {
  to: string;
  label: string;
  isPrimary?: boolean;
  isSource: boolean;
};

/** Button once rendered, `[label](path)` in the source: a link either way. */
const HeroLink: FC<HeroLinkProps> = ({ to, label, isPrimary, isSource }) =>
  isSource ? (
    <span dir="ltr" className="flex min-h-10 items-center break-all">
      <span>
        <Syntax isVisible>[</Syntax>
        <Link
          to={to}
          label={label}
          color="text"
          underlined
          className="px-0"
          onClick={to.startsWith('#') ? handleSectionLinkClick : undefined}
        >
          {label}
        </Link>
        <Syntax isVisible>]({to})</Syntax>
      </span>
    </span>
  ) : (
    <ProductAction
      to={to}
      signal="markdown_cta_click"
      label={label}
      isPrimary={isPrimary}
    >
      {label}
    </ProductAction>
  );

/** First page of a document that flips between its source and its rendering. */
export const DocumentHero: FC = () => {
  const { hero, readTheDocs } = useIntlayer('markdown-landing');
  const { locale } = useLocale();
  const [view, setView] = useState<DocumentView>('rendered');
  const pageRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion();
  const isSource = view === 'source';

  const choices: SwitchSelectorChoices<DocumentView> = [
    { content: hero.source, value: 'source' },
    { content: hero.rendered, value: 'rendered' },
  ];

  const changeView = (nextView: DocumentView) => {
    setView(nextView);
    if (!isMotionReduced) {
      pageRef.current?.animate(
        { opacity: [0.15, 1] },
        { duration: 350, easing: 'ease-in-out' }
      );
    }
  };

  return (
    <section className="relative isolate px-4 pt-10 pb-16 sm:px-6 md:px-12 md:pt-16 md:pb-24">
      <BackgroundLayout />
      <article className="mx-auto w-full max-w-5xl rounded-2xl border border-text/10 bg-background shadow-lg">
        <header className="flex items-center justify-between gap-4 border-b border-text/10 py-3 ps-5 pe-3 md:ps-8 md:pe-5">
          <span
            dir="ltr"
            className="min-w-0 truncate font-mono text-xs text-muted-foreground md:text-sm"
          >
            markdown.{locale}.content.md
          </span>
          <SwitchSelector
            choices={choices}
            value={view}
            onChange={changeView}
            size="sm"
            color="text"
            aria-label={hero.viewLabel.value}
          />
        </header>

        <div
          ref={pageRef}
          className={cn(
            'px-5 pt-10 pb-12 md:px-20 md:pt-20 md:pb-24',
            isSource && 'font-mono'
          )}
        >
          <h1
            className={cn(
              'max-w-3xl [word-break:auto-phrase] text-foreground max-md:min-h-[9.75rem] md:min-h-[9.25rem]',
              isSource
                ? 'text-3xl leading-[1.3] font-medium md:text-5xl md:leading-[1.25]'
                : 'text-5xl leading-[1.02] font-medium text-balance md:text-7xl'
            )}
          >
            <Syntax isVisible={isSource}># </Syntax>
            {hero.title}
          </h1>

          <p
            className={cn(
              'mt-8 max-w-2xl text-muted-foreground max-md:min-h-38 md:min-h-26',
              isSource
                ? 'text-sm leading-7 md:text-base md:leading-8'
                : 'text-lg leading-relaxed md:text-xl'
            )}
          >
            {hero.lead.before} <Syntax isVisible={isSource}>**</Syntax>
            <strong className="font-medium text-foreground">
              {hero.lead.markdown}
            </strong>
            <Syntax isVisible={isSource}>**</Syntax> {hero.lead.after}
          </p>

          <div
            className={cn(
              'mt-6 flex flex-col gap-3 sm:items-start md:min-h-10 md:flex-row md:flex-wrap',
              isSource ? 'text-sm md:gap-x-8' : 'sm:flex-row'
            )}
          >
            <HeroLink to="#write" label={hero.edit.value} isSource={isSource} />
            <HeroLink
              isPrimary
              to={Website_Doc_Markdown_Path}
              label={readTheDocs.value}
              isSource={isSource}
            />
          </div>

          <ul className="mt-10 flex flex-col gap-3 text-sm leading-6 text-foreground md:text-base">
            {hero.facts.map((fact) => (
              <li key={fact.value} className="flex items-start gap-3">
                {isSource ? (
                  <span className="whitespace-nowrap">
                    <Syntax isVisible>- [x]</Syntax>
                  </span>
                ) : (
                  <Check
                    aria-hidden
                    className="mt-1 size-4 shrink-0 text-muted-foreground"
                  />
                )}
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
};
