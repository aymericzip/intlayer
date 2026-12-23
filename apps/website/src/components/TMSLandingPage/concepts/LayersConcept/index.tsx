import { Avatar } from '@intlayer/design-system/avatar';
import { type FC, type PropsWithChildren, type ReactNode, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import { LocaleKey } from '~/components/ProductLanding/layout';
import { ConceptActions } from '../ConceptActions';
import { ConceptClosing } from '../ConceptClosing';
import { LOCALE_SAMPLES } from '../localeSamples';
import { LayersCanvas } from './LayersCanvas';

const CONTENT_FILE = `import { t, type Dictionary } from 'intlayer';

export default {
  key: 'cart',
  content: {
    title: t({ en: 'Your cart' }),
    action: t({ en: 'Check out' }),
  },
} satisfies Dictionary;`;

const FILL_COMMAND = 'npx intlayer fill';

const COMMITTED_LINES = `title: t({
  en: 'Your cart',
  fr: 'Votre panier',
  de: 'Warenkorb',
  ar: 'سلة التسوق',
}),`;

type StoryStepProps = PropsWithChildren<{
  title: ReactNode;
  description: ReactNode;
}>;

/** One screen of the story: plain text in the normal flow of the page. */
const StoryStep: FC<StoryStepProps> = ({ title, description, children }) => (
  <section
    data-story-step
    className="flex min-h-[72svh] flex-col justify-center gap-5 py-12 lg:min-h-svh lg:w-5/12 lg:pe-8"
  >
    <h2 className="text-3xl leading-tight font-medium text-balance text-foreground md:text-5xl md:leading-[1.08]">
      {title}
    </h2>
    <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
      {description}
    </p>
    {children && <div className="mt-2 max-w-lg min-w-0">{children}</div>}
  </section>
);

/** TMS concept A: the logo opens into one layer per language, in three.js. */
export const LayersConcept: FC = () => {
  const storyRef = useRef<HTMLDivElement>(null);
  const { layers } = useIntlayer('tms-concepts');

  return (
    <div className="flex w-full flex-col">
      <div ref={storyRef} className="relative">
        <div className="mx-auto w-full max-w-325 px-4 sm:px-6 md:px-12">
          <section
            data-story-step
            className="relative z-10 flex flex-col justify-center gap-6 pt-14 pb-6 lg:min-h-[calc(100svh-4rem)] lg:w-6/12 lg:py-16"
          >
            <h1 className="text-5xl leading-[1.02] font-medium text-balance text-foreground md:text-7xl">
              {layers.title}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground md:text-xl">
              {layers.description}
            </p>
            <ConceptActions />
          </section>
        </div>

        {/* Phones: pinned above the text. Wide screens: behind and beside it. */}
        <div className="pointer-events-none sticky top-14 z-20 h-[42svh] bg-background lg:absolute lg:inset-0 lg:top-0 lg:z-0 lg:h-auto">
          <div className="h-full lg:sticky lg:top-0 lg:h-svh">
            <LayersCanvas storyRef={storyRef} />
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-325 px-4 sm:px-6 md:px-12">
          <StoryStep
            title={layers.file.title}
            description={layers.file.description}
          >
            <div dir="ltr">
              <CodePanel
                label="cart.content.ts"
                lang="ts"
                code={CONTENT_FILE}
              />
            </div>
          </StoryStep>
          <StoryStep
            title={layers.locales.title}
            description={layers.locales.description}
          >
            <div dir="ltr">
              <CodePanel
                label="terminal"
                lang="bash"
                code={FILL_COMMAND}
                aside={
                  <span className="order-last ms-auto flex gap-1">
                    {LOCALE_SAMPLES.map(({ locale }) => (
                      <LocaleKey key={locale} locale={locale} />
                    ))}
                  </span>
                }
              />
            </div>
          </StoryStep>
          <StoryStep
            title={layers.review.title}
            description={layers.review.description}
          >
            <ul className="divide-y divide-text/10 rounded-xl border border-text/10 bg-background px-4">
              {layers.review.people.map((person, personIndex) => (
                <li
                  key={person.locale.value}
                  className="flex items-center gap-3 py-3 text-sm text-foreground"
                >
                  <Avatar fullname={person.name.value} />
                  {person.name}
                  <span className="ms-auto">
                    <LocaleKey
                      locale={person.locale.value}
                      isActive={personIndex === 0}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </StoryStep>
          <StoryStep
            title={layers.git.title}
            description={layers.git.description}
          >
            <div dir="ltr">
              <CodePanel
                label="cart.content.ts"
                lang="ts"
                code={COMMITTED_LINES}
              />
            </div>
          </StoryStep>
        </div>
      </div>

      <div className="border-t border-neutral">
        <ConceptClosing />
      </div>
    </div>
  );
};
