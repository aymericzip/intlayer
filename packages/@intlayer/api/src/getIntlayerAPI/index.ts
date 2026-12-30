import { auth, studio, editor } from '@intlayer/config/built';
import { mergeDefaults, syncBackendURL } from '@intlayer/config/client';
import type {
  CustomIntlayerConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import type { FetcherOptions } from '../fetcher';
import { getAiAPI } from './ai';
import { getAnalyticsAPI } from './analytics';
import { getAssetAPI } from './asset';
import { getAuditAPI } from './audit';
import { getBitbucketAPI } from './bitbucket';
import { getBlogCommentAPI } from './blogComment';
import { getCodebergAPI } from './codeberg';
import { getDatabaseAPI } from './database';
import { getDeletedItemAPI } from './deletedItem';
import { getDictionaryAPI } from './dictionary';
import { getEditorAPI } from './editor';
import { getEnvironmentAPI } from './environment';
import { getExperimentAPI } from './experiment';
import { getFlagAPI } from './flag';
import { getGiteeAPI } from './gitee';
import { getGithubAPI } from './github';
import { getGitlabAPI } from './gitlab';
import { getGlossaryAPI } from './glossary';
import { getNewsletterAPI } from './newsletter';
import { getOAuthAPI } from './oAuth';
import { getOrganizationAPI } from './organization';
import { getProjectAPI } from './project';
import { getSearchAPI } from './search';
import { getSiteFeaturesAPI } from './siteFeatures';
import { getStatusAPI } from './status';
import { getStripeAPI } from './stripe';
import { getTagAPI } from './tag';
import { getTranslateAPI } from './translate';
import { getUserAPI } from './user';

interface IntlayerAPIReturn {
  asset: ReturnType<typeof getAssetAPI>;
  organization: ReturnType<typeof getOrganizationAPI>;
  project: ReturnType<typeof getProjectAPI>;
  environment: ReturnType<typeof getEnvironmentAPI>;
  user: ReturnType<typeof getUserAPI>;
  oAuth: ReturnType<typeof getOAuthAPI>;
  deletedItem: ReturnType<typeof getDeletedItemAPI>;
  dictionary: ReturnType<typeof getDictionaryAPI>;
  stripe: ReturnType<typeof getStripeAPI>;
  ai: ReturnType<typeof getAiAPI>;
  analytics: ReturnType<typeof getAnalyticsAPI>;
  audit: ReturnType<typeof getAuditAPI>;
  blogComment: ReturnType<typeof getBlogCommentAPI>;
  tag: ReturnType<typeof getTagAPI>;
  glossary: ReturnType<typeof getGlossaryAPI>;
  experiment: ReturnType<typeof getExperimentAPI>;
  flag: ReturnType<typeof getFlagAPI>;
  database: ReturnType<typeof getDatabaseAPI>;
  siteFeatures: ReturnType<typeof getSiteFeaturesAPI>;
  search: ReturnType<typeof getSearchAPI>;
  editor: ReturnType<typeof getEditorAPI>;
  newsletter: ReturnType<typeof getNewsletterAPI>;
  github: ReturnType<typeof getGithubAPI>;
  gitlab: ReturnType<typeof getGitlabAPI>;
  bitbucket: ReturnType<typeof getBitbucketAPI>;
  codeberg: ReturnType<typeof getCodebergAPI>;
  gitee: ReturnType<typeof getGiteeAPI>;
  translate: ReturnType<typeof getTranslateAPI>;
  status: ReturnType<typeof getStatusAPI>;
}

export const getIntlayerAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: Pick<CustomIntlayerConfig, 'auth' | 'studio' | 'editor'>
): IntlayerAPIReturn => {
  const resolvedConfig = mergeDefaults(syncBackendURL(intlayerConfig ?? {}), {
    auth,
    studio,
    editor,
  }) as unknown as IntlayerConfig;

  return {
    asset: getAssetAPI(authAPIOptions, resolvedConfig),
    organization: getOrganizationAPI(authAPIOptions, resolvedConfig),
    project: getProjectAPI(authAPIOptions, resolvedConfig),
    environment: getEnvironmentAPI(authAPIOptions, resolvedConfig),
    user: getUserAPI(authAPIOptions, resolvedConfig),
    oAuth: getOAuthAPI(authAPIOptions, resolvedConfig),
    deletedItem: getDeletedItemAPI(authAPIOptions, resolvedConfig),
    dictionary: getDictionaryAPI(authAPIOptions, resolvedConfig),
    stripe: getStripeAPI(authAPIOptions, resolvedConfig),
    ai: getAiAPI(authAPIOptions, resolvedConfig),
    analytics: getAnalyticsAPI(authAPIOptions, resolvedConfig),
    audit: getAuditAPI(authAPIOptions, resolvedConfig),
    blogComment: getBlogCommentAPI(authAPIOptions, resolvedConfig),
    tag: getTagAPI(authAPIOptions, resolvedConfig),
    glossary: getGlossaryAPI(authAPIOptions, resolvedConfig),
    experiment: getExperimentAPI(authAPIOptions, resolvedConfig),
    flag: getFlagAPI(authAPIOptions, resolvedConfig),
    database: getDatabaseAPI(authAPIOptions, resolvedConfig),
    siteFeatures: getSiteFeaturesAPI(authAPIOptions, resolvedConfig),
    search: getSearchAPI(authAPIOptions, resolvedConfig),
    editor: getEditorAPI(authAPIOptions, resolvedConfig),
    newsletter: getNewsletterAPI(authAPIOptions, resolvedConfig),
    github: getGithubAPI(authAPIOptions, resolvedConfig),
    gitlab: getGitlabAPI(authAPIOptions, resolvedConfig),
    bitbucket: getBitbucketAPI(authAPIOptions, resolvedConfig),
    codeberg: getCodebergAPI(authAPIOptions, resolvedConfig),
    gitee: getGiteeAPI(authAPIOptions, resolvedConfig),
    translate: getTranslateAPI(authAPIOptions, resolvedConfig),
    status: getStatusAPI(authAPIOptions, resolvedConfig),
  };
};

export type IntlayerAPI = ReturnType<typeof getIntlayerAPI>;
