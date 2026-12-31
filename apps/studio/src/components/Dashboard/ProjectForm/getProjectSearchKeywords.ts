import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { getFrameworkDisplay } from './projectFrameworks';

type SearchedProject = Pick<
  ProjectAPI,
  'configuration' | 'environments' | 'framework' | 'repository'
>;

/**
 * Texts that find a project besides its name: URLs, repository, technology and
 * description. Same fields as the search of the backend.
 *
 * @param project - Project of a list.
 * @returns The texts, the most relevant first.
 */
export const getProjectSearchKeywords = ({
  configuration,
  environments = [],
  framework,
  repository,
}: SearchedProject): (string | undefined)[] => [
  configuration?.editor?.applicationURL,
  ...(configuration?.editor?.otherApplicationURLs ?? []),
  ...(configuration?.analytics?.domains ?? []),
  repository?.url,
  repository?.provider,
  framework,
  getFrameworkDisplay(framework)?.name,
  ...environments.flatMap((environment) => [
    environment.name,
    environment.configuration?.editor?.applicationURL,
  ]),
  configuration?.ai?.applicationContext,
];
