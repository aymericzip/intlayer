import {
  Website_Domain,
  Website_Origin,
  WellKnown_AgentSkills_Path,
} from '@intlayer/design-system/routes';
import {
  type AiCatalogEntry,
  createAiCatalogResponse,
  INTLAYER_AI_CATALOG_ENTRIES,
} from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import { type AgentSkill, agentSkills } from '~/utils/agentSkills';

/** Builds an absolute website URL from a root-relative path. */
const getWebsiteUrl = (path: string): string => `${Website_Origin}${path}`;

/**
 * Catalog metadata for each published agent skill, keyed by its SKILL.md
 * `name` front matter.
 *
 * Hand-written rather than derived: the front matter `description` is phrased
 * for a coding agent deciding whether to load the document, while these queries
 * are phrased the way a developer asks the question in the first place, which
 * is what a registry embeds.
 */
const SKILL_CATALOG_METADATA: Readonly<
  Record<
    string,
    {
      readonly displayName: string;
      readonly representativeQueries: readonly [string, string, ...string[]];
    }
  >
> = {
  'intlayer-angular': {
    displayName: 'Intlayer for Angular',
    representativeQueries: [
      'set up internationalization in an Angular application',
      'translate an Angular component with Intlayer',
      'register the Intlayer providers in an Angular app',
    ],
  },
  'intlayer-astro': {
    displayName: 'Intlayer for Astro',
    representativeQueries: [
      'add multilingual content to an Astro site',
      'read Intlayer content from an Astro component',
      'handle server-side translated content in Astro',
    ],
  },
  'intlayer-cli': {
    displayName: 'Intlayer CLI',
    representativeQueries: [
      'build my Intlayer dictionaries from the command line',
      'audit which translations are missing in my project',
      'fill and push translations with the intlayer CLI',
    ],
  },
  'intlayer-compiler': {
    displayName: 'Intlayer Compiler',
    representativeQueries: [
      'extract translations from my components automatically',
      'use Intlayer without writing content declaration files by hand',
      'configure the Intlayer compiler in my build tool',
    ],
  },
  'intlayer-config': {
    displayName: 'Intlayer Configuration',
    representativeQueries: [
      'configure which locales my application supports',
      'create an intlayer.config.ts file',
      'change where Intlayer writes its generated dictionaries',
    ],
  },
  'intlayer-content': {
    displayName: 'Intlayer Content Declaration',
    representativeQueries: [
      'write a pluralized translation with Intlayer',
      'embed markdown inside a translated content file',
      'declare conditional or nested content per locale',
    ],
  },
  'intlayer-next-js': {
    displayName: 'Intlayer for Next.js',
    representativeQueries: [
      'set up internationalization in a Next.js App Router project',
      'translate a Next.js server component',
      'add localized routing to a Next.js application',
    ],
  },
  'intlayer-preact': {
    displayName: 'Intlayer for Preact',
    representativeQueries: [
      'set up internationalization in a Preact application',
      'translate a Preact component with Intlayer',
      'use the useIntlayer hook in Preact',
    ],
  },
  'intlayer-react': {
    displayName: 'Intlayer for React',
    representativeQueries: [
      'set up internationalization in a React application',
      'translate a React component with Intlayer',
      'read translations with the useIntlayer hook',
    ],
  },
  'intlayer-remote-content': {
    displayName: 'Intlayer Remote Content and Studio',
    representativeQueries: [
      'fetch translations from Intlayer Studio at runtime',
      'let non-developers edit content without redeploying the app',
      'load remote dictionaries on the server',
    ],
  },
  'intlayer-solid': {
    displayName: 'Intlayer for SolidJS',
    representativeQueries: [
      'set up internationalization in a SolidJS application',
      'translate a Solid component with Intlayer',
      'use the useIntlayer hook in Solid',
    ],
  },
  'intlayer-svelte': {
    displayName: 'Intlayer for Svelte and SvelteKit',
    representativeQueries: [
      'set up internationalization in a SvelteKit application',
      'translate a Svelte component with Intlayer',
      'read an Intlayer store in Svelte',
    ],
  },
  'intlayer-usage': {
    displayName: 'Intlayer Getting Started',
    representativeQueries: [
      'get started with Intlayer in an existing project',
      'where do I declare Intlayer content files',
      'how does Intlayer structure a multilingual project',
    ],
  },
  'intlayer-vue': {
    displayName: 'Intlayer for Vue and Nuxt',
    representativeQueries: [
      'set up internationalization in a Vue or Nuxt application',
      'translate a Vue component with Intlayer',
      'use the useIntlayer composable in Vue',
    ],
  },
};

/**
 * Derives catalog metadata for a skill that predates or postdates
 * {@link SKILL_CATALOG_METADATA}, so a newly published skill is still
 * discoverable — with weaker queries — instead of being dropped.
 *
 * @param skill - Skill missing a hand-written catalog entry.
 */
const getFallbackSkillMetadata = (
  skill: AgentSkill
): (typeof SKILL_CATALOG_METADATA)[string] => ({
  displayName: skill.name,
  representativeQueries: [
    `how do I use Intlayer for ${skill.name.replace(/^intlayer-/, '').replace(/-/g, ' ')}`,
    // First sentence of the front matter summary, which states what the skill does.
    skill.description.split('. ')[0]?.trim() ?? skill.description,
  ],
});

/** Turns every published agent skill into a catalog entry. */
const getSkillEntries = (): readonly AiCatalogEntry[] =>
  agentSkills.map((skill) => {
    const { displayName, representativeQueries } =
      SKILL_CATALOG_METADATA[skill.name] ?? getFallbackSkillMetadata(skill);

    return {
      identifier: `urn:air:${Website_Domain}:skill:${skill.name}`,
      displayName,
      // A single SKILL.md document, not an archive.
      type: 'application/agent-skills+md',
      url: getWebsiteUrl(
        `${WellKnown_AgentSkills_Path}/${skill.name}/SKILL.md`
      ),
      description: skill.description,
      representativeQueries,
      tags: ['i18n', 'intlayer', 'agent-skill'],
    };
  });

export const Route = createFileRoute('/.well-known/ai-catalog.json')({
  server: {
    handlers: {
      GET: () =>
        createAiCatalogResponse({
          displayName: 'Intlayer',
          origin: Website_Origin,
          entries: [...INTLAYER_AI_CATALOG_ENTRIES, ...getSkillEntries()],
        }),
    },
  },
});
