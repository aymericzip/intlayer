import type { QueryFilter } from 'mongoose';
import type { Project } from '@/types/project.types';
import {
  createWordSearchConditions,
  type WordSearchCondition,
} from './createWordSearchConditions';

/** Searched fields of a project. Never add a credential. */
const PROJECT_SEARCH_FIELDS = [
  'name',
  // Description of the application
  'configuration.ai.applicationContext',
  'configuration.editor.applicationURL',
  'configuration.editor.otherApplicationURLs',
  'configuration.analytics.domains',
  'environments.name',
  'environments.configuration.editor.applicationURL',
  'repository.url',
  'repository.owner',
  'repository.repository',
  'repository.provider',
  'framework',
] as const;

/** Framework ids that their usual name, without separators, does not match. */
const FRAMEWORK_IDS_BY_NAME: ReadonlyMap<string, string> = new Map([
  ['javascript', 'vanilla'],
  ['solidjs', 'solid'],
  ['vuejs', 'vue'],
  ['adonisjs', 'adonis'],
]);

/**
 * Conditions of a text searched in the projects, to combine with `$and`.
 *
 * @param search - Text typed by the user.
 */
export const createProjectSearchConditions = (
  search: string
): WordSearchCondition[] =>
  createWordSearchConditions(search, PROJECT_SEARCH_FIELDS, (word) => {
    const framework = FRAMEWORK_IDS_BY_NAME.get(word);

    return framework ? [{ framework }] : [];
  });

/**
 * Projects in which one of the users has a role. Viewers are only listed in
 * `viewersIds`.
 *
 * @param userIds - Ids of the users.
 */
export const createProjectMemberFilter = (
  userIds: string[]
): QueryFilter<Project> => {
  const isMember = { $in: userIds };

  return {
    $or: [
      { membersIds: isMember },
      { adminsIds: isMember },
      { viewersIds: isMember },
    ],
  };
};
