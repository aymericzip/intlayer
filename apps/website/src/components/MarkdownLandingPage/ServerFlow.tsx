import { Container } from '@intlayer/design-system/container';
import {
  Website_Doc_Environment_Angular_Path,
  Website_Doc_Environment_Lit_Path,
  Website_Doc_Environment_NextJS_Path,
  Website_Doc_Environment_NuxtAndVue_Path,
  Website_Doc_Environment_ViteAndPreact_Path,
  Website_Doc_Environment_ViteAndReact_Path,
  Website_Doc_Environment_ViteAndSolid_Path,
  Website_Doc_Environment_ViteAndSvelte_Path,
  Website_Doc_Environment_ViteAndVue_Path,
} from '@intlayer/design-system/routes';
import { TechLogo, type TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { type FC, type PropsWithChildren, type ReactNode, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { parseMarkdown } from 'react-intlayer/markdown';
import { useFramework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import { Link } from '~/components/Link/Link';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import { HighlightedCode } from '~/components/ProductLanding/highlight/HighlightedCode';
import { ProductSection } from '~/components/ProductLanding/layout';
import { Reveal } from '~/components/ProductLanding/motion';
import { SSR_EXAMPLES } from './ssrExamples';

/** Real output of the parser for the text of the code samples. */
const PARSED_DOCUMENT = JSON.stringify(
  parseMarkdown('## My title \n\nLorem Ipsum')
);

type Guide = { name: string; logo: TechLogoName; path: string };

const GUIDES = [
  {
    name: 'Next.js',
    logo: 'nextjs',
    path: Website_Doc_Environment_NextJS_Path,
  },
  {
    name: 'React',
    logo: 'react',
    path: Website_Doc_Environment_ViteAndReact_Path,
  },
  { name: 'Vue', logo: 'vue', path: Website_Doc_Environment_ViteAndVue_Path },
  { name: 'Nuxt', logo: 'nuxt', path: Website_Doc_Environment_NuxtAndVue_Path },
  {
    name: 'Svelte',
    logo: 'svelte',
    path: Website_Doc_Environment_ViteAndSvelte_Path,
  },
  {
    name: 'Solid',
    logo: 'solid',
    path: Website_Doc_Environment_ViteAndSolid_Path,
  },
  {
    name: 'Preact',
    logo: 'preact',
    path: Website_Doc_Environment_ViteAndPreact_Path,
  },
  {
    name: 'Angular',
    logo: 'angular',
    path: Website_Doc_Environment_Angular_Path,
  },
  { name: 'Lit', logo: 'lit', path: Website_Doc_Environment_Lit_Path },
] as const satisfies readonly Guide[];

type FlowStepProps = PropsWithChildren<{
  number: number;
  title: ReactNode;
  className?: string;
}>;

const FlowStep: FC<FlowStepProps> = ({
  number,
  title,
  className,
  children,
}) => (
  <li className={cn('min-w-0', className)}>
    <h3 className="mb-4 flex gap-3 text-lg font-medium text-foreground">
      <span className="text-muted-foreground tabular-nums">{number}</span>
      {title}
    </h3>
    {children}
  </li>
);

/** Server code, the JSON it sends, and the browser code, going down in steps. */
export const ServerFlow: FC = () => {
  const { server } = useIntlayer('markdown-landing');
  const { framework } = useFramework();
  const flowRef = useRef<HTMLOListElement>(null);
  const isMotionReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: flowRef,
    offset: ['start 80%', 'end 60%'],
  });
  // The line goes from the server to the browser with the scroll
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const example = SSR_EXAMPLES[framework];

  return (
    <ProductSection className="py-16 md:py-28">
      <Reveal className="mb-12 flex flex-col items-start gap-8 md:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="max-w-2xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
            {server.title}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {server.description}
          </p>
        </div>
        <FrameworkSelector />
      </Reveal>

      <div className="relative ps-6 md:ps-10">
        <span
          aria-hidden
          className="absolute inset-y-0 start-0 w-px bg-text/10"
        />
        <m.span
          aria-hidden
          style={isMotionReduced ? undefined : { scaleY: lineScale }}
          className="absolute inset-y-0 start-0 w-px origin-top bg-text"
        />
        <ol ref={flowRef} className="flex flex-col gap-12 lg:gap-14">
          <FlowStep number={1} title={server.parse} className="lg:me-[34%]">
            <div dir="ltr">
              <CodePanel
                label={example.server.fileName}
                code={example.server.code}
                lang={example.server.lang}
              />
            </div>
          </FlowStep>
          <FlowStep number={2} title={server.travel} className="lg:mx-[17%]">
            <Container
              dir="ltr"
              roundedSize="lg"
              border
              padding="lg"
              className="block border-text/10 bg-background text-left text-sm leading-7 break-all"
            >
              <HighlightedCode code={PARSED_DOCUMENT} language="json" />
            </Container>
          </FlowStep>
          <FlowStep number={3} title={server.render} className="lg:ms-[34%]">
            <div dir="ltr">
              <CodePanel
                label={example.client.fileName}
                code={example.client.code}
                lang={example.client.lang}
              />
            </div>
          </FlowStep>
        </ol>
      </div>

      <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="text-sm text-muted-foreground">{server.guides}</p>
        <ul className="flex flex-wrap gap-2">
          {GUIDES.map(({ name, logo, path }) => (
            <li key={name}>
              <Link
                to={path}
                label={name}
                variant="button-outlined"
                color="text"
                size="sm"
                roundedSize="full"
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <TechLogo name={logo} aria-hidden="true" className="size-4" />
                  {name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </ProductSection>
  );
};
