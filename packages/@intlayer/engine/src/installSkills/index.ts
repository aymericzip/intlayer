import { existsSync, promises as fs } from 'node:fs';
import path from 'node:path';
import { v } from '@intlayer/config/logger';
import { findPackageJsonFiles } from '../init/utils/intlayerDependencies';
import { detectConfiguredSkills } from './detectConfiguredSkills';
import {
  getSkillDirectoryName,
  type ReferenceCache,
  renderSkill,
  SKILL_FILE_NAME,
} from './renderSkill';

/**
 * Metadata for each available documentation skill.
 */
export const SKILLS_METADATA = {
  Config: 'Intlayer configuration documentation',
  Content: 'Reference for all Intlayer content node types (t, enu, etc.)',
  Markdown:
    'Markdown / rich text content: md(), MDX components, MarkdownProvider, SSR',
  Usage: 'How to use Intlayer in your project',
  CLI: 'Intlayer CLI commands and usage',
  Compiler:
    'Intlayer Compiler setup and usage for automatic content extraction without .content files',
  BundleOptimization:
    'Purge, minify and import modes; writing code the bundle optimizer can follow',
  DynamicDictionaries:
    'Collections (item) and variants (A/B tests, database records, ambient variant)',
  RemoteContent:
    'How to use Intlayer with remote content (Intlayer Studio) and server-side content',
  Database:
    'Intlayer Database: typed multilingual tables, Auto Fill, user-owned records',
  Analytics:
    'Intlayer Analytics: page views, content exposure, A/B tests and conversions',
  FeatureFlags:
    'Typed feature flags: useFlag / getFlag, switched from Intlayer Studio without a rebuild',
  AbTesting:
    'A/B tests on content or code: experiments, arms, targeting, goals and results',
  LiveContent:
    'Studio content and flags in a running app without a rebuild (intlayer live)',
  DevTools: 'ESLint, LSP, VS Code & Chrome extensions, MCP server and CI/CD',
  Compat:
    'Migrate from i18next, next-intl, react-intl, vue-i18n, Lingui… keeping their API',
  NextJS: 'Next.js-specific usage (Server & Client components)',
  React: 'React-specific syntax and hooks usage',
  Vue: 'Vue-specific composables and syntax',
  Svelte: 'Svelte-specific stores and syntax',
  Angular: 'Angular-specific syntax and Injectable Function usage',
  Preact: 'Preact-specific syntax and hooks usage',
  Solid: 'Solid-specific syntax and hooks usage',
  Astro: 'Astro-specific usage, middleware and islands',
  Lit: 'Lit-specific ReactiveController usage (useIntlayer, useLocale)',
  Vanilla: 'Framework-less JavaScript usage (vanilla-intlayer)',
  Remix: 'Remix 3 router middleware and request-scoped hooks',
  Backend:
    'Server-side usage for Express, Fastify, Hono, NestJS, AdonisJS and Elysia',
} as const;

export type Skill = keyof typeof SKILLS_METADATA;

export const SKILLS = Object.keys(SKILLS_METADATA) as Skill[];

/** Skills preselected for every project, whatever its stack. */
const BASE_SKILLS: Skill[] = [
  'Usage',
  'Content',
  'Config',
  'CLI',
  'Compiler',
  'BundleOptimization',
  'DevTools',
];

/**
 * Packages whose presence in `package.json` preselects a framework skill.
 * Both the framework itself and its Intlayer adapter are listed, so a skill is
 * suggested before and after the adapter is installed.
 */
const SKILL_TRIGGER_PACKAGES: Partial<Record<Skill, string[]>> = {
  NextJS: ['next', 'next-intlayer'],
  React: [
    'react',
    'react-intlayer',
    'react-native-intlayer',
    'react-scripts-intlayer',
    'lynx-intlayer',
  ],
  Preact: ['preact', 'preact-intlayer'],
  Solid: ['solid-js', '@solidjs/start', 'solid-intlayer'],
  Vue: ['vue', 'nuxt', 'vue-intlayer', 'nuxt-intlayer'],
  Svelte: ['svelte', '@sveltejs/kit', 'svelte-intlayer'],
  Angular: ['@angular/core', '@analogjs/platform', 'angular-intlayer'],
  Astro: ['astro', 'astro-intlayer'],
  Lit: ['lit', 'lit-intlayer'],
  Vanilla: ['vanilla-intlayer'],
  Remix: ['remix', 'remix-intlayer'],
  Compat: [
    'i18next',
    'react-i18next',
    'next-i18next',
    'next-intl',
    'use-intl',
    'react-intl',
    'vue-i18n',
    '@lingui/core',
    '@lingui/react',
    '@nuxtjs/i18n',
    '@ngx-translate/core',
    '@jsverse/transloco',
    'svelte-i18n',
    'next-translate',
    'node-polyglot',
    'i18n-js',
    '@intlayer/i18next',
    '@intlayer/react-i18next',
    '@intlayer/next-i18next',
    '@intlayer/next-intl',
    '@intlayer/use-intl',
    '@intlayer/react-intl',
    '@intlayer/vue-i18n',
    '@intlayer/lingui',
    '@intlayer/sync-json-plugin',
    '@intlayer/sync-po-plugin',
  ],
  Database: ['@intlayer/db'],
  Analytics: ['@intlayer/analytics'],
  Backend: [
    'express',
    'fastify',
    'hono',
    'elysia',
    '@nestjs/core',
    '@adonisjs/core',
    'express-intlayer',
    'fastify-intlayer',
    'hono-intlayer',
    'elysia-intlayer',
    'adonis-intlayer',
  ],
};

/**
 * Resolves the skills to preselect from the project's installed packages and
 * the features of its Intlayer configuration.
 *
 * @param dependencies - Merged `dependencies` and `devDependencies` of `package.json`.
 * @param projectRoot - Directory of the Intlayer configuration, ignored when omitted.
 * @returns The base skills plus every skill the project uses.
 */
export const getInitialSkills = (
  dependencies: Record<string, string>,
  projectRoot?: string
): Skill[] => {
  const configuredSkills = projectRoot
    ? detectConfiguredSkills(projectRoot)
    : [];
  const detectedSkills = SKILLS.filter(
    (skill) =>
      configuredSkills.includes(skill) ||
      SKILL_TRIGGER_PACKAGES[skill]?.some(
        (packageName) => packageName in dependencies
      )
  );

  return [...BASE_SKILLS, ...detectedSkills];
};

export interface PlatformMetadata {
  label: string;
  dir: string;
  check?: () => boolean;
}

/**
 * Metadata and configuration for each supported platform.
 */
export const PLATFORMS_METADATA: Record<string, PlatformMetadata> = {
  Cursor: {
    label: 'Cursor',
    dir: '.cursor/skills',
    check: () =>
      process.env.CURSOR === 'true' || process.env.TERM_PROGRAM === 'cursor',
  },
  Windsurf: {
    label: 'Windsurf',
    dir: '.windsurf/skills',
    check: () =>
      process.env.WINDSURF === 'true' ||
      process.env.TERM_PROGRAM === 'windsurf',
  },
  Trae: {
    label: 'Trae',
    dir: '.trae/skills',
    check: () =>
      process.env.TRAE === 'true' || process.env.TERM_PROGRAM === 'trae',
  },
  TraeCN: {
    label: 'Trae CN',
    dir: '.trae/skills',
    check: () => process.env.TRAE_CN === 'true',
  },
  VSCode: {
    label: 'VS Code',
    dir: '.vscode/skills',
    check: () =>
      process.env.VSCODE === 'true' || process.env.TERM_PROGRAM === 'vscode',
  },
  OpenCode: {
    label: 'OpenCode',
    dir: '.opencode/skills',
    check: () => process.env.OPENCODE === 'true',
  },
  Claude: {
    label: 'Claude Code',
    dir: '.claude/skills',
    check: () =>
      process.env.CLAUDE === 'true' || process.env.CLAUDECODE === '1',
  },
  GitHub: {
    label: 'GitHub Copilot Workspace',
    dir: '.github/skills',
    check: () =>
      process.env.GITHUB_ACTIONS === 'true' || !!process.env.GITHUB_WORKSPACE,
  },
  Antigravity: {
    label: 'Antigravity',
    dir: '.agent/skills',
  },
  Augment: {
    label: 'Augment',
    dir: '.augment/skills',
  },
  OpenClaw: {
    label: 'OpenClaw',
    dir: 'skills',
  },
  Cline: {
    label: 'Cline',
    dir: '.cline/skills',
  },
  CodeBuddy: {
    label: 'CodeBuddy',
    dir: '.codebuddy/skills',
  },
  CommandCode: {
    label: 'Command Code',
    dir: '.commandcode/skills',
  },
  Continue: {
    label: 'Continue',
    dir: '.continue/skills',
  },
  Crush: {
    label: 'Crush',
    dir: '.crush/skills',
  },
  Droid: {
    label: 'Droid',
    dir: '.factory/skills',
  },
  Goose: {
    label: 'Goose',
    dir: '.goose/skills',
  },
  IFlow: {
    label: 'iFlow CLI',
    dir: '.iflow/skills',
  },
  Junie: {
    label: 'Junie',
    dir: '.junie/skills',
  },
  KiloCode: {
    label: 'Kilo Code',
    dir: '.kilocode/skills',
  },
  Kiro: {
    label: 'Kiro CLI',
    dir: '.kiro/skills',
  },
  Kode: {
    label: 'Kode',
    dir: '.kode/skills',
  },
  MCPJam: {
    label: 'MCPJam',
    dir: '.mcpjam/skills',
  },
  MistralVibe: {
    label: 'Mistral Vibe',
    dir: '.vibe/skills',
  },
  Mux: {
    label: 'Mux',
    dir: '.mux/skills',
  },
  OpenHands: {
    label: 'OpenHands',
    dir: '.openhands/skills',
  },
  Pi: {
    label: 'Pi',
    dir: '.pi/skills',
  },
  Qoder: {
    label: 'Qoder',
    dir: '.qoder/skills',
  },
  Qwen: {
    label: 'Qwen Code',
    dir: '.qwen/skills',
  },
  RooCode: {
    label: 'Roo Code',
    dir: '.roo/skills',
  },
  Zencoder: {
    label: 'Zencoder',
    dir: '.zencoder/skills',
  },
  Neovate: {
    label: 'Neovate',
    dir: '.neovate/skills',
  },
  Pochi: {
    label: 'Pochi',
    dir: '.pochi/skills',
  },
  Other: {
    label: 'Other',
    dir: 'skills',
  },
} as const;

export type Platform = keyof typeof PLATFORMS_METADATA;

export const PLATFORMS = Object.keys(PLATFORMS_METADATA) as Platform[];

/**
 * Root folders too common to identify a platform on their own (e.g. `.github`
 * exists in most repositories regardless of the AI tool in use).
 */
const AMBIGUOUS_PLATFORM_DIRECTORIES = new Set([
  '.github',
  '.vscode',
  'skills',
]);

/** Root config folder of a platform (e.g. `.cursor`), if it identifies it. */
const getPlatformDirectory = (platform: Platform): string | undefined => {
  const [rootDirectory] = (PLATFORMS_METADATA[platform]?.dir ?? '').split('/');

  if (!rootDirectory || AMBIGUOUS_PLATFORM_DIRECTORIES.has(rootDirectory)) {
    return undefined;
  }

  return rootDirectory;
};

/**
 * Detects the AI platform in use. The environment of the running tool wins;
 * otherwise the first platform whose config folder (`.claude`, `.cursor`…)
 * exists in the project root is returned.
 */
export const detectPlatform = (projectRoot: string): Platform | undefined =>
  PLATFORMS.find((platform) => PLATFORMS_METADATA[platform]?.check?.()) ??
  PLATFORMS.find((platform) => {
    const platformDirectory = getPlatformDirectory(platform);

    return (
      platformDirectory !== undefined &&
      existsSync(path.join(projectRoot, platformDirectory))
    );
  });

/** Writes files into a skill directory, creating the missing folders. */
const writeSkillFiles = async (
  skillDirectory: string,
  files: Iterable<[relativePath: string, content: string]>
): Promise<void> => {
  for (const [relativePath, content] of files) {
    const filePath = path.join(skillDirectory, relativePath);

    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, content, 'utf-8');
  }
};

/**
 * Installs skills using the "Agent Skills" directory standard.
 * Standard: <PROJECT_ROOT>/<CONFIG_DIR>/skills/<SKILL_NAME>/SKILL.md
 */
export const installSkills = async (
  projectRoot: string,
  platform: Platform,
  skills: Skill[]
): Promise<string> => {
  const relativeDir = PLATFORMS_METADATA[platform]?.dir ?? 'skills';
  const skillsBaseDir = path.join(projectRoot, relativeDir);
  const referenceCache: ReferenceCache = new Map();
  let createdSkillCount = 0;

  await fs.mkdir(skillsBaseDir, { recursive: true });

  for (const skill of skills) {
    const renderedSkill = await renderSkill(skill, { referenceCache });

    if (!renderedSkill) continue;

    for (const { url, error } of renderedSkill.failedReferences) {
      console.warn(
        `Warning: Failed to download ref ${url} for skill ${skill}`,
        error
      );
    }

    await writeSkillFiles(
      path.join(skillsBaseDir, getSkillDirectoryName(skill)),
      renderedSkill.files
    );
    createdSkillCount++;
  }

  if (createdSkillCount === 0) {
    return `No skill files were created. Check your asset paths.`;
  }

  return `${v} Created ${createdSkillCount} skills in ${skillsBaseDir}`;
};

/**
 * Directory shared by several agents, where `npx skills add` installs skills.
 * It belongs to no platform, so it is only looked up when upgrading.
 */
const SHARED_SKILLS_DIRECTORY = '.agents/skills';

/** Every directory, relative to a project, that may hold Intlayer skills. */
const SKILLS_DIRECTORIES: string[] = [
  ...new Set([
    SHARED_SKILLS_DIRECTORY,
    ...Object.values(PLATFORMS_METADATA).map(({ dir }) => dir),
  ]),
];

type InstalledSkill = { skill: Skill; directory: string };

/**
 * Finds the Intlayer skills installed in the project and in its workspaces,
 * for every platform. A directory linked from several places is listed once.
 */
const findInstalledSkills = async (
  projectRoot: string
): Promise<InstalledSkill[]> => {
  const projectDirectories = new Set([
    projectRoot,
    ...(await findPackageJsonFiles(projectRoot)).map((packageJsonPath) =>
      path.join(projectRoot, path.dirname(packageJsonPath))
    ),
  ]);
  const installedSkills = new Map<string, InstalledSkill>();

  for (const projectDirectory of projectDirectories) {
    for (const skillsDirectory of SKILLS_DIRECTORIES) {
      const skillsBaseDir = path.join(projectDirectory, skillsDirectory);

      if (!existsSync(skillsBaseDir)) continue;

      for (const skill of SKILLS) {
        const directory = path.join(
          skillsBaseDir,
          getSkillDirectoryName(skill)
        );

        if (!existsSync(path.join(directory, SKILL_FILE_NAME))) continue;

        const realDirectory = await fs.realpath(directory);

        if (!installedSkills.has(realDirectory)) {
          installedSkills.set(realDirectory, { skill, directory });
        }
      }
    }
  }

  return [...installedSkills.values()];
};

/** Whether a file already holds the content, whatever its line endings. */
const isFileUpToDate = async (
  filePath: string,
  content: string
): Promise<boolean> => {
  try {
    const currentContent = await fs.readFile(filePath, 'utf-8');

    return (
      currentContent.replaceAll('\r\n', '\n') ===
      content.replaceAll('\r\n', '\n')
    );
  } catch {
    return false;
  }
};

export type UpgradeSkillsOptions = {
  /** List the outdated skills without writing them. */
  dryRun?: boolean;
};

export type UpgradeSkillsResult = {
  /** Directories of the Intlayer skills found in the project. */
  installedSkillDirectories: string[];
  /** Directories of the skills rewritten (or to rewrite, in dry-run mode). */
  outdatedSkillDirectories: string[];
  /** Documentation URLs that could not be downloaded; local copies are kept. */
  failedReferenceUrls: string[];
};

/**
 * Brings the Intlayer skills already installed in the project (every platform
 * and workspace) up to date with the ones of the running version. Only the
 * files that differ are written, and no new skill is added.
 */
export const upgradeSkills = async (
  projectRoot: string,
  options?: UpgradeSkillsOptions
): Promise<UpgradeSkillsResult> => {
  const installedSkills = await findInstalledSkills(projectRoot);
  const referenceCache: ReferenceCache = new Map();
  const outdatedSkillDirectories: string[] = [];
  const failedReferenceUrls = new Set<string>();

  for (const { skill, directory } of installedSkills) {
    const renderedSkill = await renderSkill(skill, {
      referenceCache,
      hasInstalledReference: (referencePath) =>
        existsSync(path.join(directory, referencePath)),
    });

    if (!renderedSkill) continue;

    for (const { url } of renderedSkill.failedReferences) {
      failedReferenceUrls.add(url);
    }

    const outdatedFiles: [string, string][] = [];

    for (const [relativePath, content] of renderedSkill.files) {
      if (
        !(await isFileUpToDate(path.join(directory, relativePath), content))
      ) {
        outdatedFiles.push([relativePath, content]);
      }
    }

    if (outdatedFiles.length === 0) continue;

    if (!options?.dryRun) await writeSkillFiles(directory, outdatedFiles);

    outdatedSkillDirectories.push(directory);
  }

  return {
    installedSkillDirectories: installedSkills.map(
      ({ directory }) => directory
    ),
    outdatedSkillDirectories,
    failedReferenceUrls: [...failedReferenceUrls],
  };
};
