import { TechLogos } from '@intlayer/design-system/tech-logo';
import type { ComponentType, SVGProps } from 'react';
import { LINK_SCOPES } from '#components/Dashboard/ProjectForm/RepositoryLink/providers';
import { AppleLogo } from '#components/logos/AppleLogo';
import { GoogleColorLogo } from '#components/logos/GoogleColorLogo';

export type SocialProvider = {
  /** Brand name, the same in every language. */
  name: string;
  /** Provider id of better-auth. */
  id: 'github' | 'google' | 'gitlab' | 'atlassian' | 'linkedin' | 'apple';
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Brand color of a logo drawn in the text color. */
  iconClassName?: string;
  /**
   * Repository access up front: the account can import a project right after
   * sign-in, without a second consent screen.
   */
  scopes?: string[];
};

export const SOCIAL_PROVIDERS = {
  github: {
    name: 'GitHub',
    id: 'github',
    Icon: TechLogos.GITHUB,
    scopes: LINK_SCOPES.github,
  },
  google: { name: 'Google', id: 'google', Icon: GoogleColorLogo },
  gitlab: {
    name: 'GitLab',
    id: 'gitlab',
    Icon: TechLogos.GITLAB,
    scopes: LINK_SCOPES.gitlab,
  },
  bitbucket: {
    name: 'Bitbucket',
    id: 'atlassian',
    Icon: TechLogos.BITBUCKET,
    scopes: LINK_SCOPES.bitbucket,
  },
  linkedin: {
    name: 'LinkedIn',
    id: 'linkedin',
    Icon: TechLogos.LINKEDIN,
    iconClassName: 'text-[#0a66c2] dark:text-[#70b5f9]',
  },
  // Ready, but not offered yet
  apple: { name: 'Apple', id: 'apple', Icon: AppleLogo },
} satisfies Record<string, SocialProvider>;

export type SocialProviderName = keyof typeof SOCIAL_PROVIDERS;

/** Always shown, the others wait behind "more options". */
export const MAIN_PROVIDERS = [
  'github',
  'google',
] as const satisfies SocialProviderName[];

export const OTHER_PROVIDERS = [
  'gitlab',
  'bitbucket',
  'linkedin',
] as const satisfies SocialProviderName[];
