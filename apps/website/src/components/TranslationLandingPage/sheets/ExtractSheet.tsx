import { CodeBlock } from '@intlayer/design-system/ide';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { useInView, useReducedMotion } from 'framer-motion';
import { type FC, type ReactNode, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useFramework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import { Link } from '~/components/Link/Link';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import {
  EXTRACT_FRAMEWORKS,
  getExtractedContent,
  getExtractSample,
} from '../extractSamples';
import { Sheet } from './Sheet';

/** Time the hardcoded component stays before the command runs by itself. */
const EXTRACT_DELAY = 1600;

type CodePaneProps = {
  path: string;
  children: ReactNode;
  className?: string;
};

const CodePane: FC<CodePaneProps> = ({ path, children, className }) => (
  <div dir="ltr" className={cn('min-w-0 text-left', className)}>
    <p className="mb-3 font-mono text-xs text-muted-foreground">{path}</p>
    {children}
  </div>
);

/** `intlayer extract`, on a component of the chosen framework. */
export const ExtractSheet: FC = () => {
  const { extract: content } = useIntlayer('translate-story');
  const { framework } = useFramework();
  const sample = getExtractSample(framework);

  const demoRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(demoRef, { once: true, amount: 0.5 });
  const isMotionReduced = useReducedMotion();
  // The visitor decides as soon as they use the switch
  const [chosenState, setChosenState] = useState<boolean>();
  const [isPlayed, setIsPlayed] = useState(false);
  const isExtracted = chosenState ?? isPlayed;

  useEffect(() => {
    if (!isInView) return;

    const timeout = window.setTimeout(
      () => setIsPlayed(true),
      isMotionReduced ? 0 : EXTRACT_DELAY
    );

    return () => window.clearTimeout(timeout);
  }, [isInView, isMotionReduced]);

  return (
    <Sheet
      title={content.title}
      description={content.description}
      aside={
        <Link
          to="/doc/concept/cli/extract"
          label={content.link.value}
          color="text"
          underlined
        >
          <InlineCommands>{content.link}</InlineCommands>
        </Link>
      }
    >
      <div ref={demoRef}>
        <div className="flex flex-wrap items-center gap-4 border-y border-text/10 py-3">
          <SwitchSelector
            aria-label={content.state.value}
            size="sm"
            value={isExtracted}
            onChange={setChosenState}
            choices={[
              { content: content.before, value: false },
              { content: content.after, value: true },
            ]}
          />
          <div className="ms-auto max-w-full overflow-x-auto max-sm:ms-0">
            <FrameworkSelector frameworks={[...EXTRACT_FRAMEWORKS]} />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <CodePane path={sample.componentPath} className="min-h-88">
            <CodeBlock lang={sample.lang} className="text-sm leading-6">
              {isExtracted ? sample.after : sample.before}
            </CodeBlock>
          </CodePane>
          <CodePane
            path={sample.contentPath}
            className={cn(
              'transition duration-500 motion-reduce:transition-none',
              !isExtracted && 'translate-y-2 opacity-0'
            )}
          >
            <CodeBlock lang="ts" className="text-sm leading-6">
              {getExtractedContent(sample.dictionaryKey)}
            </CodeBlock>
          </CodePane>
        </div>
      </div>
    </Sheet>
  );
};
