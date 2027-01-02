import type { Option } from '@clack/prompts';
import {
  detectPlatform,
  getInitialSkills,
  installSkills,
  PLATFORMS,
  PLATFORMS_METADATA,
  type Platform,
  SKILLS,
  SKILLS_METADATA,
  type Skill,
} from '@intlayer/engine/cli';
import enquirer from 'enquirer';
import { getProjectDependencies, resolveProjectRoot } from './init';
import { loadPrompts } from './loadPrompts';
import { isInteractiveTerminal } from './utils/isInteractiveTerminal';
import { parseChoice } from './utils/parseChoice';
import {
  getSkipOption,
  getSkippedMessage,
  SKIP_VALUE,
  type SkipValue,
} from './utils/skipStep';

/** Command that runs the skills step on its own, suggested when it is skipped. */
const INIT_SKILLS_COMMAND = 'intlayer init skills';

/** Labels of the skills whose identifier does not split into readable words. */
const SKILL_LABELS: Partial<Record<Skill, string>> = {
  NextJS: 'Next.js',
  AbTesting: 'A/B Testing',
};

/** Build checkbox entries using the descriptions from the skill catalog. */
const getSkillOptions = (skills: Skill[]) =>
  skills.map((skill) => ({
    value: skill,
    label: SKILL_LABELS[skill] ?? skill.replace(/([a-z])([A-Z])/g, '$1 $2'),
    hint: SKILLS_METADATA[skill],
  })) as Option<Skill>[];

/** Selectable categories in the order shown by both init flows. */
const SKILL_GROUPS = {
  Core: getSkillOptions([
    'Usage',
    'Config',
    'Content',
    'Markdown',
    'DynamicDictionaries',
  ]),
  'Tooling & migration': getSkillOptions([
    'CLI',
    'DevTools',
    'Compiler',
    'BundleOptimization',
    'Compat',
  ]),
  Studio: getSkillOptions([
    'RemoteContent',
    'Database',
    'Analytics',
    'FeatureFlags',
    'AbTesting',
    'LiveContent',
  ]),
  'Frameworks & runtimes': getSkillOptions([
    'NextJS',
    'React',
    'Vue',
    'Svelte',
    'Angular',
    'Preact',
    'Solid',
    'Astro',
    'Lit',
    'Vanilla',
    'Remix',
    'Backend',
  ]),
};

export const PLATFORM_OPTIONS: Array<{
  value: Platform;
  label: string;
  hint: string;
}> = PLATFORMS.map((platform) => ({
  value: platform,
  label: PLATFORMS_METADATA[platform]?.label ?? '',
  hint: `(${PLATFORMS_METADATA[platform]?.dir})`,
}));

/**
 * Asks which AI platform the user is using, preselecting the detected one.
 * Resolves to `undefined` when the step is skipped or the prompt cancelled.
 *
 * @param skipCommand - Command suggested by the "Skip for now" entry.
 */
export const promptPlatform = async (
  projectRoot: string,
  skipCommand: string
): Promise<Platform | undefined> => {
  const detectedPlatform = detectPlatform(projectRoot);
  const skipOption = getSkipOption(skipCommand);

  try {
    const response = await enquirer.prompt<{ platform: Platform | SkipValue }>({
      type: 'autocomplete',
      name: 'platform',
      message: 'Which platform are you using? (Type to search)',
      multiple: false,
      initial: detectedPlatform
        ? PLATFORMS.indexOf(detectedPlatform)
        : undefined,
      choices: [
        ...PLATFORM_OPTIONS.map((option) => ({
          name: option.value,
          message: option.label,
          hint: option.hint,
        })),
        {
          name: skipOption.value,
          message: skipOption.label,
          hint: `(${skipOption.hint})`,
        },
      ],
    });

    return response.platform === SKIP_VALUE ? undefined : response.platform;
  } catch {
    return undefined;
  }
};

/** Options of {@link initSkills}; anything omitted is prompted for. */
export type InitSkillsOptions = {
  /** AI platform to install the skills for. */
  platform?: Platform;
  /** Skills to install. Defaults to the ones matching the project stack. */
  skills?: Skill[];
};

/** Validates a `--platform` value, ignoring case. */
export const parsePlatform = (value: string): Platform =>
  parseChoice(value, PLATFORMS, '--platform');

/** Validates the `--skills` values, ignoring case. */
export const parseSkills = (values: string[]): Skill[] =>
  values
    .flatMap((value) => value.split(','))
    .filter((value) => value.trim() !== '')
    .map((value) => parseChoice(value, SKILLS, '--skills'));

/**
 * Resolves the platform without prompting: the given one, else the detected
 * one. Logs how to pass it and sets a failing exit code when neither exists.
 */
export const resolvePlatformWithoutPrompt = async (
  projectRoot: string,
  platform: Platform | undefined,
  command: string
): Promise<Platform | undefined> => {
  const resolvedPlatform = platform ?? detectPlatform(projectRoot);

  if (!resolvedPlatform) {
    const p = await loadPrompts();

    p.log.error(
      `No AI platform detected. Pass it explicitly: ${command} --platform <platform>\nPlatforms: ${PLATFORMS.join(', ')}`
    );
    process.exitCode = 1;
  }

  return resolvedPlatform;
};

/**
 * Installs the Intlayer documentation skills. The skills are picked first, then
 * the platform. Without a terminal (AI agents, CI), nothing is prompted: the
 * skills default to the project stack and the platform to the detected one.
 * Resolves to the platform used, so a following step (e.g. MCP) can reuse it
 * without asking again.
 */
export const initSkills = async (
  projectRoot?: string,
  options: InitSkillsOptions = {}
): Promise<Platform | undefined> => {
  const p = await loadPrompts();

  const root = resolveProjectRoot(projectRoot);
  const isInteractive = isInteractiveTerminal();

  p.intro('Initializing Intlayer skills');

  const initialSkills = getInitialSkills(getProjectDependencies(root), root);

  const selectedSkills =
    options.skills ??
    (isInteractive
      ? await p.groupMultiselect<Skill>({
          message:
            'Select the documentation skills to provide to your AI (none to skip):',
          initialValues: initialSkills,
          options: SKILL_GROUPS,
          required: false,
        })
      : initialSkills);

  if (p.isCancel(selectedSkills) || selectedSkills.length === 0) {
    if (isInteractive) {
      p.outro(getSkippedMessage('Skills', INIT_SKILLS_COMMAND));
    } else {
      p.cancel('Operation cancelled. No skills selected.');
    }
    return;
  }

  const platform = isInteractive
    ? (options.platform ?? (await promptPlatform(root, INIT_SKILLS_COMMAND)))
    : await resolvePlatformWithoutPrompt(
        root,
        options.platform,
        INIT_SKILLS_COMMAND
      );

  if (!platform) {
    if (isInteractive) {
      p.outro(getSkippedMessage('Skills', INIT_SKILLS_COMMAND));
    } else {
      p.cancel('Operation cancelled. No platform selected.');
    }
    return;
  }

  const s = p.spinner();
  s.start('Installing skills...');

  try {
    const result = await installSkills(root, platform, selectedSkills);

    s.stop('Skills installed successfully');

    p.note(result, 'Success');
  } catch (error) {
    s.stop('Failed to install skills');
    p.log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }

  p.outro('Intlayer skills initialization complete');

  return platform;
};
