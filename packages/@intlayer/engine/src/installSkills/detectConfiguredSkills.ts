import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as recast from 'recast';
import { INTLAYER_CONFIG_FILE_CANDIDATES } from '../init/studio';
import {
  getPropertyName,
  getPropertyValue,
} from '../init/utils/configObjectProperties';
import { typescriptParser } from '../utils/babelParser';
import type { Skill } from './index';

/**
 * Sections of `intlayer.config.*` whose presence preselects a skill. `auth`
 * alone is not enough: `intlayer init` always writes it.
 */
const SKILL_TRIGGER_SECTIONS: Partial<Record<Skill, string[]>> = {
  RemoteContent: ['auth.clientId', 'studio'],
  Database: ['schemas', 'database'],
  Analytics: ['analytics'],
  FeatureFlags: ['flags'],
  AbTesting: ['experiments'],
  LiveContent: ['liveContent'],
};

/**
 * Names of the sections a configuration file declares (`auth`), and of their
 * direct fields (`auth.clientId`). The file is parsed, never run.
 */
const getConfigurationSections = (
  content: string,
  isJSON: boolean
): Set<string> => {
  const sections = new Set<string>();
  const ast = recast.parse(isJSON ? `(${content})` : content, {
    parser: typescriptParser,
  });

  recast.visit(ast, {
    visitObjectExpression: ({ node }) => {
      for (const property of node.properties) {
        const name = getPropertyName(property);

        if (!name) continue;

        sections.add(name);

        const value = getPropertyValue(property);

        if (!recast.types.namedTypes.ObjectExpression.check(value)) continue;

        for (const field of value.properties) {
          const fieldName = getPropertyName(field);

          if (fieldName) sections.add(`${name}.${fieldName}`);
        }
      }

      // Deeper objects are not sections
      return false;
    },
  });

  return sections;
};

/**
 * Skills matching the features configured in the `intlayer.config.*` file of a
 * project. Returns none when the file is missing or cannot be parsed.
 *
 * @param projectRoot - Directory holding the configuration file.
 */
export const detectConfiguredSkills = (projectRoot: string): Skill[] => {
  const fileName = INTLAYER_CONFIG_FILE_CANDIDATES.find((candidate) =>
    existsSync(join(projectRoot, candidate))
  );

  if (!fileName) return [];

  try {
    const sections = getConfigurationSections(
      readFileSync(join(projectRoot, fileName), 'utf-8'),
      fileName.endsWith('.json')
    );

    return (Object.keys(SKILL_TRIGGER_SECTIONS) as Skill[]).filter((skill) =>
      SKILL_TRIGGER_SECTIONS[skill]?.some((section) => sections.has(section))
    );
  } catch {
    return [];
  }
};
