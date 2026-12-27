import {
  type FC,
  type JSX,
  lazy,
  type ReactNode,
  Suspense,
  type SVGProps,
} from 'react';
import { cn } from '../../utils/cn';
import type { TechLogoName } from './types';

export type TechLogoProps = SVGProps<SVGSVGElement> & {
  name: TechLogoName;
  /**
   * Rendered while the logo chunk loads. Defaults to a pulsing `<div>`; pass
   * `null` inside SVG markup, where an HTML element breaks the SSR parse.
   */
  fallback?: ReactNode;
};

/**
 * This ensures React.lazy always receives a valid component.
 */
const dynamicLogo = (importFn: () => Promise<any>, exportName: string) =>
  lazy(async () => {
    const module = await importFn();
    const asset = module[exportName];

    return { default: asset };
  });

const logoRecord: Record<TechLogoName, ReturnType<typeof dynamicLogo>> = {
  adonis: dynamicLogo(() => import('./logos/Adonis'), 'AdonisLogo'),
  angular: dynamicLogo(() => import('./logos/Angular'), 'AngularLogo'),
  astro: dynamicLogo(() => import('./logos/Astro'), 'AstroLogo'),
  elysia: dynamicLogo(() => import('./logos/Elysia'), 'ElysiaLogo'),
  express: dynamicLogo(() => import('./logos/Express'), 'ExpressLogo'),
  fastify: dynamicLogo(() => import('./logos/Fastify'), 'FastifyLogo'),
  hono: dynamicLogo(() => import('./logos/Hono'), 'HonoLogo'),
  lynx: dynamicLogo(() => import('./logos/Lynx'), 'LynxLogo'),
  nestjs: dynamicLogo(() => import('./logos/NestJS'), 'NestJSLogo'),
  nextjs: dynamicLogo(() => import('./logos/Nextjs'), 'NextJSLogo'),
  node: dynamicLogo(() => import('./logos/Node'), 'NodejsLogo'),
  nuxt: dynamicLogo(() => import('./logos/Nuxt'), 'NuxtLogo'),
  preact: dynamicLogo(() => import('./logos/Preact'), 'PreactLogo'),
  react: dynamicLogo(() => import('./logos/Reactjs'), 'ReactLogo'),
  remix: dynamicLogo(() => import('./logos/Remix'), 'RemixLogo'),
  solid: dynamicLogo(() => import('./logos/Solid'), 'SolidLogo'),
  svelte: dynamicLogo(() => import('./logos/Svelte'), 'SvelteLogo'),
  tanstack: dynamicLogo(() => import('./logos/Tanstack'), 'TanstackLogo'),
  typescript: dynamicLogo(() => import('./logos/TypeScript'), 'TypeScriptLogo'),
  vite: dynamicLogo(() => import('./logos/Vitejs'), 'ViteLogo'),
  vue: dynamicLogo(() => import('./logos/Vuejs'), 'VuejsLogo'),
  lit: dynamicLogo(() => import('./logos/Lit'), 'LitLogo'),
  vanilla: dynamicLogo(() => import('./logos/Vanilla'), 'JavaScriptLogo'),
  htmx: dynamicLogo(() => import('./logos/HTMX'), 'HTMXLogo'),
  anthropic: dynamicLogo(() => import('./logos/Anthropic'), 'AnthropicLogo'),
  claude: dynamicLogo(() => import('./logos/Claude'), 'ClaudeLogo'),
  chatgpt: dynamicLogo(() => import('./logos/ChatGPT'), 'ChatGPTLogo'),
  deepseek: dynamicLogo(() => import('./logos/DeepSeek'), 'DeepSeekLogo'),
  gemini: dynamicLogo(() => import('./logos/Gemini'), 'GeminiLogo'),
  googleai: dynamicLogo(() => import('./logos/GoogleAI'), 'GoogleAILogo'),
  grok: dynamicLogo(() => import('./logos/Grok'), 'GrokLogo'),
  mistral: dynamicLogo(() => import('./logos/Mistral'), 'MistralLogo'),
  ollama: dynamicLogo(() => import('./logos/Ollama'), 'OllamaLogo'),
  openai: dynamicLogo(() => import('./logos/OpenAI'), 'OpenAILogo'),
  perplexity: dynamicLogo(() => import('./logos/Perplexity'), 'PerplexityLogo'),
  github: dynamicLogo(() => import('./logos/GitHub'), 'GitHubLogo'),
  gitlab: dynamicLogo(() => import('./logos/GitLab'), 'GitLabLogo'),
  bitbucket: dynamicLogo(() => import('./logos/Bitbucket'), 'BitbucketLogo'),
  codeberg: dynamicLogo(() => import('./logos/Codeberg'), 'CodebergLogo'),
  gitee: dynamicLogo(() => import('./logos/Gitee'), 'GiteeLogo'),
  google: dynamicLogo(() => import('./logos/Google'), 'GoogleLogo'),
  linkedin: dynamicLogo(() => import('./logos/LinkedIn'), 'LinkedInLogo'),
  atlassian: dynamicLogo(() => import('./logos/Atlassian'), 'AtlassianLogo'),
  microsoft: dynamicLogo(() => import('./logos/Microsoft'), 'MicrosoftLogo'),
};

export const TechLogo: FC<TechLogoProps> = ({
  name,
  fallback,
  ...props
}): JSX.Element => {
  const LazyLogo = logoRecord[name as TechLogoName];

  if (!LazyLogo) {
    return <></>;
  }

  return (
    <Suspense
      fallback={
        fallback === undefined ? (
          <div
            className={cn('animate-pulse bg-neutral-200', props.className)}
          />
        ) : (
          fallback
        )
      }
    >
      <LazyLogo {...(props as any)} />
    </Suspense>
  );
};
