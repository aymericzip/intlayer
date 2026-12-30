import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import type {
  PermissionAction,
  PermissionCategoryId,
} from './accessKeyPermissions';

/** Translated names of the permissions, the same as in the sidebar. */
export const usePermissionLabels = () => {
  const { actions, resources, resourceInformation } = useIntlayer(
    'access-key-permissions'
  );
  const { navigation, sections } = useIntlayer('dashboard-sidebar');

  const categoryLabels: Record<PermissionCategoryId, ReactNode> = {
    content: sections.content,
    database: navigation.database.title,
    development: sections.development,
    insights: sections.insights,
    settings: sections.settings,
  };

  const actionLabels: Record<PermissionAction, string> = {
    read: actions.read.value,
    write: actions.write.value,
    admin: actions.admin.value,
  };

  const resourceLabels: Partial<Record<string, string>> = {
    dictionary: navigation.dictionaries.title.value,
    tag: navigation.tags.title.value,
    glossary: navigation.glossary.title.value,
    databaseSchema: resources.databaseSchema.value,
    databaseRecord: resources.databaseRecord.value,
    flag: navigation.flags.title.value,
    experiment: navigation.experiments.title.value,
    analytics: navigation.analytics.title.value,
    project: navigation.project.title.value,
    organization: navigation.organization.title.value,
    user: resources.user.value,
  };

  /** Falls back to the raw name of a resource the interface does not know. */
  const getResourceLabel = (resource: string): string =>
    resourceLabels[resource] ?? resource;

  const resourceInformationTexts: Partial<Record<string, string>> = {
    analytics: resourceInformation.analytics.value,
  };

  /** Explanation of a resource whose rights are not obvious, if any. */
  const getResourceInformation = (resource: string): string | undefined =>
    resourceInformationTexts[resource];

  return {
    categoryLabels,
    actionLabels,
    getResourceLabel,
    getResourceInformation,
  };
};
