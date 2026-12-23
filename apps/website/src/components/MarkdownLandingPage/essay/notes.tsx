import { Container } from '@intlayer/design-system/container';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { MarkdownRenderer } from 'react-intlayer/markdown';
import { HighlightedCode } from '~/components/ProductLanding/highlight/HighlightedCode';
import { DOCUMENT_COMPONENTS } from '../documentComponents';
import {
  FRONT_MATTER_FIELDS,
  LANGUAGE_FILES,
  type SampleLanguage,
  UNWANTED_TAG,
} from './samples';
import { type Heading, TableOfContents } from './TableOfContents';

export type NoteTone = 'sky' | 'amber' | 'violet' | 'emerald' | 'rose';

const TONES: Record<NoteTone, { panel: string; caption: string }> = {
  sky: {
    panel: 'border-sky-500/25 bg-sky-500/10',
    caption: 'text-sky-800 dark:text-sky-200',
  },
  amber: {
    panel: 'border-amber-500/30 bg-amber-500/10',
    caption: 'text-amber-800 dark:text-amber-200',
  },
  violet: {
    panel: 'border-violet-500/25 bg-violet-500/10',
    caption: 'text-violet-800 dark:text-violet-200',
  },
  emerald: {
    panel: 'border-emerald-500/25 bg-emerald-500/10',
    caption: 'text-emerald-800 dark:text-emerald-200',
  },
  rose: {
    panel: 'border-rose-500/25 bg-rose-500/10',
    caption: 'text-rose-800 dark:text-rose-200',
  },
};

type NoteProps = PropsWithChildren<{
  tone: NoteTone;
  caption: ReactNode;
}>;

/** Live specimen beside the text, on a panel in the colour of its section. */
export const Note: FC<NoteProps> = ({ tone, caption, children }) => (
  <Container
    roundedSize="2xl"
    border
    className={cn('min-w-0 gap-4 p-4 md:p-6', TONES[tone].panel)}
  >
    <p
      className={cn('px-1 text-sm leading-6 font-medium', TONES[tone].caption)}
    >
      {caption}
    </p>
    <Container
      roundedSize="xl"
      transparency="none"
      className="min-h-52 bg-background p-5 md:p-6"
    >
      {children}
    </Container>
  </Container>
);

/** Quiet mono line naming a file or an expression, always left to right. */
const MonoLine: FC<PropsWithChildren> = ({ children }) => (
  <p
    dir="ltr"
    className="font-mono text-sm leading-6 break-words text-muted-foreground"
  >
    {children}
  </p>
);

/** Note text, smaller than the text of the page. */
const NOTE_COMPONENTS = {
  ...DOCUMENT_COMPONENTS,
  h1: ({ children }: PropsWithChildren) => (
    <p className="mt-3 text-2xl leading-snug font-medium text-foreground">
      {children}
    </p>
  ),
  p: ({ children }: PropsWithChildren) => (
    <p className="mt-1 text-base leading-7 text-muted-foreground">{children}</p>
  ),
};

const LANGUAGE_CHOICES: SwitchSelectorChoices<SampleLanguage> = [
  { content: 'EN', value: 'en' },
  { content: 'FR', value: 'fr' },
  { content: '日本語', value: 'ja' },
];

/** One page, displayed from the file of the chosen language. */
export const LanguageNote: FC = () => {
  const { notes } = useIntlayer('markdown-landing-essay');
  const [language, setLanguage] = useState<SampleLanguage>('en');

  return (
    <div className="flex flex-col items-start gap-4">
      <SwitchSelector
        choices={LANGUAGE_CHOICES}
        value={language}
        onChange={setLanguage}
        size="sm"
        aria-label={notes.language.value}
      />
      <div>
        <MonoLine>
          coffee.
          <strong className="text-sky-700 dark:text-sky-300">{language}</strong>
          .content.md
        </MonoLine>
        <div lang={language} dir="ltr">
          <MarkdownRenderer components={NOTE_COMPONENTS}>
            {LANGUAGE_FILES[language].markdown}
          </MarkdownRenderer>
        </div>
      </div>
    </div>
  );
};

type FieldName = (typeof FRONT_MATTER_FIELDS)[number]['name'];

/** Front matter whose lines show how code reads them. */
export const FrontMatterNote: FC = () => {
  const { notes } = useIntlayer('markdown-landing-essay');
  const [fieldName, setFieldName] = useState<FieldName>('title');
  const field = FRONT_MATTER_FIELDS.find(({ name }) => name === fieldName);

  return (
    <div dir="ltr" className="font-mono text-sm leading-6">
      <span aria-hidden className="block text-muted-foreground">
        ---
      </span>
      <fieldset aria-label={notes.fields.value}>
        {FRONT_MATTER_FIELDS.map(({ name, yaml }) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === fieldName}
            onClick={() => setFieldName(name)}
            className={cn(
              '-mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-md px-2 py-1 text-start transition outline-none focus-visible:ring-2 focus-visible:ring-text/40 motion-reduce:transition-none',
              name === fieldName
                ? 'bg-amber-500/15'
                : 'opacity-70 hover:opacity-100'
            )}
          >
            <HighlightedCode code={`${name}: ${yaml}`} language="yaml" />
          </button>
        ))}
      </fieldset>
      <span aria-hidden className="block text-muted-foreground">
        ---
      </span>
      <div
        aria-live="polite"
        className="mt-4 border-t border-text/10 pt-4 whitespace-pre-wrap"
      >
        <HighlightedCode
          code={`coffee.metadata.${fieldName};\n// → ${field?.value}`}
          language="ts"
        />
      </div>
    </div>
  );
};

type Design = 'default' | 'custom';

/** The same Markdown, with the plain tags or with custom components. */
export const ComponentsNote: FC = () => {
  const { notes } = useIntlayer('markdown-landing-essay');
  const [design, setDesign] = useState<Design>('default');

  const choices: SwitchSelectorChoices<Design> = [
    { content: notes.defaultDesign, value: 'default' },
    { content: notes.yourDesign, value: 'custom' },
  ];

  return (
    <div className="flex flex-col items-start gap-4">
      <SwitchSelector
        choices={choices}
        value={design}
        onChange={setDesign}
        size="sm"
        aria-label={notes.design.value}
      />
      <p dir="auto" className="text-sm leading-6 whitespace-pre-wrap">
        <HighlightedCode code={notes.designSample.value} language="markdown" />
      </p>
      <div className="min-h-38 w-full border-t border-text/10 pt-4">
        <MarkdownRenderer
          key={design}
          components={
            design === 'custom' ? CUSTOM_COMPONENTS : PLAIN_COMPONENTS
          }
        >
          {notes.designSample.value}
        </MarkdownRenderer>
      </div>
    </div>
  );
};

const PLAIN_COMPONENTS = {
  h3: ({ children }: PropsWithChildren) => (
    <p className="font-serif text-lg font-bold text-foreground">{children}</p>
  ),
  blockquote: ({ children }: PropsWithChildren) => (
    <blockquote className="mx-8 mt-3 font-serif text-base leading-6 text-foreground">
      {children}
    </blockquote>
  ),
};

const CUSTOM_COMPONENTS = {
  h3: ({ children }: PropsWithChildren) => (
    <p className="text-2xl font-medium text-violet-700 dark:text-violet-300">
      {children}
    </p>
  ),
  blockquote: ({ children }: PropsWithChildren) => (
    <blockquote className="mt-3 rounded-xl bg-violet-600 px-4 py-3 text-base leading-6 text-white">
      {children}
    </blockquote>
  ),
};

type HeadingNoteProps = {
  label: ReactNode;
  headings: readonly Heading[];
  activeId: string;
};

/** Contents of this text, with the tag of the title being read. */
export const HeadingNote: FC<HeadingNoteProps> = ({
  activeId,
  ...contents
}) => (
  <div className="flex flex-col gap-5">
    <TableOfContents {...contents} activeId={activeId} />
    <p
      dir="ltr"
      className="border-t border-text/10 pt-4 text-left text-sm leading-6 break-words"
    >
      <HighlightedCode code={`<h3 id="${activeId}">`} language="html" />
    </p>
  </div>
);

type FilterState = 'off' | 'on';

const UnwantedTag: FC = () => (
  <bdi className="rounded-md bg-rose-500/15 px-1.5 py-0.5 font-mono text-sm break-all text-rose-700 dark:text-rose-300">
    {UNWANTED_TAG}
  </bdi>
);

/** Comment received from outside, with and without its unwanted tag. */
export const FilterNote: FC = () => {
  const { notes } = useIntlayer('markdown-landing-essay');
  const [filter, setFilter] = useState<FilterState>('on');

  const choices: SwitchSelectorChoices<FilterState> = [
    { content: notes.filterOff, value: 'off' },
    { content: notes.filterOn, value: 'on' },
  ];

  return (
    <div className="flex flex-col items-start gap-4">
      <SwitchSelector
        choices={choices}
        value={filter}
        onChange={setFilter}
        size="sm"
        aria-label={notes.filter.value}
      />
      <dl className="flex w-full flex-col gap-4 text-base leading-7">
        <div>
          <dt className="text-sm text-muted-foreground">{notes.received}</dt>
          <dd className="text-foreground">
            {notes.comment} <UnwantedTag />
          </dd>
        </div>
        <div aria-live="polite">
          <dt className="text-sm text-muted-foreground">{notes.output}</dt>
          <dd className="text-foreground">
            {notes.comment} {filter === 'off' && <UnwantedTag />}
          </dd>
        </div>
      </dl>
    </div>
  );
};
