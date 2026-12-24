import {
  App_Dashboard_Analytics_Path,
  App_Dashboard_Database_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Editor_Path,
  App_Dashboard_Experiments_Path,
  App_Dashboard_Flags_Path,
  App_Dashboard_Organization_Path,
  App_Dashboard_Profile_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Translate_Path,
  Studio_Origin,
} from '@intlayer/design-system/routes';

/** Sections of the project settings, as in the hash of their URL. */
export const PROJECT_SECTIONS = [
  'general',
  'members',
  'access-keys',
  'configuration',
  'ai',
  'repository',
  'usage',
  'danger-zone',
] as const;

export type ProjectSection = (typeof PROJECT_SECTIONS)[number];

/** Sections of the organization settings rebuilt for the guides. */
export const ORGANIZATION_SECTIONS = [
  'general',
  'members',
  'plan',
  'danger-zone',
] as const;

export type OrganizationSection = (typeof ORGANIZATION_SECTIONS)[number];

/** Pages rebuilt in the window of the guides. */
export type GuidePage =
  | 'overview'
  | 'dictionary'
  | 'analytics'
  | 'database'
  | 'profile'
  | `projects#${ProjectSection}`
  | `organization#${OrganizationSection}`;

/** Pages borrowed from the landing pages. */
export type StoryPage =
  | 'editor'
  | 'translate'
  | 'assistant'
  | 'flags'
  | 'experiments';

/** Value of the `page` attribute of the `<StudioView>` tag. */
export type StudioViewPage = GuidePage | StoryPage;

const getSectionPaths = <Scope extends string, Section extends string>(
  scope: Scope,
  basePath: string,
  sections: readonly Section[]
) =>
  Object.fromEntries(
    sections.map((section) => [`${scope}#${section}`, `${basePath}#${section}`])
  ) as Record<`${Scope}#${Section}`, string>;

/** Path of each page in Studio. */
export const STUDIO_VIEW_PATHS: Record<StudioViewPage, string> = {
  overview: '/',
  dictionary: App_Dashboard_Dictionaries_Path,
  analytics: App_Dashboard_Analytics_Path,
  database: App_Dashboard_Database_Path,
  profile: App_Dashboard_Profile_Path,
  ...getSectionPaths('projects', App_Dashboard_Projects_Path, PROJECT_SECTIONS),
  ...getSectionPaths(
    'organization',
    App_Dashboard_Organization_Path,
    ORGANIZATION_SECTIONS
  ),
  editor: App_Dashboard_Editor_Path,
  translate: App_Dashboard_Translate_Path,
  assistant: '/',
  flags: App_Dashboard_Flags_Path,
  experiments: App_Dashboard_Experiments_Path,
};

const STORY_PAGES: readonly StudioViewPage[] = [
  'editor',
  'translate',
  'assistant',
  'flags',
  'experiments',
] satisfies readonly StoryPage[];

export const isStoryPage = (page: StudioViewPage): page is StoryPage =>
  STORY_PAGES.includes(page);

export const isStudioViewPage = (
  page: string | undefined
): page is StudioViewPage =>
  page !== undefined && Object.hasOwn(STUDIO_VIEW_PATHS, page);

/** Address of a page without its protocol, as a browser displays it. */
export const getDisplayedUrl = (page: StudioViewPage): string =>
  `${new URL(Studio_Origin).host}${STUDIO_VIEW_PATHS[page]}`.replace(/\/$/, '');

/** Controls a guide can point at, with the `highlight` attribute. */
export const HIGHLIGHTS = [
  'account',
  'accounts',
  'add',
  'auto-fill',
  'columns',
  'create',
  'credits',
  'delete',
  'environments',
  'invite',
  'locales',
  'password',
  'passkeys',
  'projects',
  'provider',
  'refresh',
  'rename',
  'role',
  'two-factor',
  'upgrade',
] as const;

export type Highlight = (typeof HIGHLIGHTS)[number];

export const isHighlight = (value: string | undefined): value is Highlight =>
  HIGHLIGHTS.some((highlight) => highlight === value);
