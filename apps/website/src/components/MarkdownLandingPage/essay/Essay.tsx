import { slugify } from '@intlayer/core/markdown';
import { Accordion } from '@intlayer/design-system/accordion';
import { Website_Doc_HTML_Path } from '@intlayer/design-system/routes';
import type { ComponentProps, FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MarkdownRenderer } from 'react-intlayer/markdown';
import { Link } from '~/components/Link/Link';
import { ProductSection } from '~/components/ProductLanding/layout';
import { Reveal } from '~/components/ProductLanding/motion';
import { DOCUMENT_COMPONENTS } from '../documentComponents';
import { ComponentsCode } from './ComponentsCode';
import {
  ComponentsNote,
  FilterNote,
  FrontMatterNote,
  HeadingNote,
  LanguageNote,
  Note,
  type NoteTone,
} from './notes';
import { useActiveHeading } from './useActiveHeading';

/** Large and calm: this column is for reading. */
const ESSAY_COMPONENTS = {
  ...DOCUMENT_COMPONENTS,
  h3: ({ id, children }: ComponentProps<'h3'>) => (
    <h3
      id={id}
      className="mb-5 scroll-mt-28 text-2xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-4xl"
    >
      {children}
    </h3>
  ),
  p: ({ children }: ComponentProps<'p'>) => (
    <p className="mt-4 text-lg leading-8 text-pretty text-muted-foreground">
      {children}
    </p>
  ),
};

/** Short texts rendered from Markdown, each beside a live specimen. */
export const Essay: FC = () => {
  const { title, contents, sections, notes, html, code } = useIntlayer(
    'markdown-landing-essay'
  );
  // The ids the renderer gives to the titles
  const headings = sections.map((section) => ({
    id: slugify(section.title.value),
    title: section.title.value,
  }));
  const activeId = useActiveHeading(headings.map(({ id }) => id));

  const sectionNotes: Record<
    string,
    { tone: NoteTone; caption: ReactNode; specimen: ReactNode }
  > = {
    languages: {
      tone: 'sky',
      caption: notes.languageCaption,
      specimen: <LanguageNote />,
    },
    frontMatter: {
      tone: 'amber',
      caption: notes.fieldCaption,
      specimen: <FrontMatterNote />,
    },
    components: {
      tone: 'violet',
      caption: notes.designCaption,
      specimen: <ComponentsNote />,
    },
    headings: {
      tone: 'emerald',
      caption: notes.readingCaption,
      specimen: (
        <HeadingNote label={contents} headings={headings} activeId={activeId} />
      ),
    },
    strings: {
      tone: 'rose',
      caption: notes.filterCaption,
      specimen: <FilterNote />,
    },
  };

  return (
    <ProductSection className="py-16 md:py-28">
      <Reveal>
        <h2 className="mb-12 max-w-3xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:mb-20 md:text-6xl">
          {title}
        </h2>
      </Reveal>

      <div className="flex flex-col gap-16 md:gap-24">
        {sections.map((section) => {
          const { tone, caption, specimen } = sectionNotes[section.key.value]!;

          return (
            <Reveal
              key={section.key.value}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20"
            >
              <div className="min-w-0">
                <MarkdownRenderer components={ESSAY_COMPONENTS} forceBlock>
                  {`### ${section.title.value}\n\n${section.body.value}`}
                </MarkdownRenderer>
                {section.key.value === 'components' && (
                  <Accordion header={code} label={code.value} className="mt-6">
                    <ComponentsCode />
                    <Link
                      to={Website_Doc_HTML_Path}
                      label={html.value}
                      color="text"
                      underlined
                      className="mt-4 inline-block px-0 text-sm"
                    >
                      {html}
                    </Link>
                  </Accordion>
                )}
              </div>
              <Note tone={tone} caption={caption}>
                {specimen}
              </Note>
            </Reveal>
          );
        })}
      </div>
    </ProductSection>
  );
};
