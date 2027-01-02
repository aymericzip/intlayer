import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { GroupMultiSelectOptions } from '@clack/prompts';
import { SKILLS, type Skill } from '@intlayer/engine/cli';
import { initMCP } from './initMCP';
import { initSkills, parsePlatform, parseSkills } from './initSkills';
import { SKIP_VALUE } from './utils/skipStep';

const installSkillsMock = vi.hoisted(() => vi.fn(async () => 'installed'));
const installMCPMock = vi.hoisted(() => vi.fn(async () => 'configured'));
const groupMultiselectMock = vi.hoisted(() =>
  vi.fn<(options: GroupMultiSelectOptions<Skill>) => Promise<Skill[]>>()
);
const selectMock = vi.hoisted(() => vi.fn());
const logErrorMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  installSkills: installSkillsMock,
  installMCP: installMCPMock,
}));

vi.mock('./loadPrompts', () => ({
  loadPrompts: async () => ({
    intro: vi.fn(),
    outro: outroMock,
    note: vi.fn(),
    cancel: vi.fn(),
    groupMultiselect: groupMultiselectMock,
    select: selectMock,
    isCancel: (value: unknown) => typeof value === 'symbol',
    spinner: () => ({ start: vi.fn(), stop: vi.fn() }),
    log: { error: logErrorMock },
  }),
}));

const isInteractiveTerminalMock = vi.hoisted(() => vi.fn(() => false));
const outroMock = vi.hoisted(() => vi.fn());

vi.mock('./utils/isInteractiveTerminal', () => ({
  isInteractiveTerminal: isInteractiveTerminalMock,
}));

/** Environment variables the platform detection reads. */
const PLATFORM_ENV_VARIABLES = [
  'CURSOR',
  'TERM_PROGRAM',
  'WINDSURF',
  'TRAE',
  'TRAE_CN',
  'VSCODE',
  'OPENCODE',
  'CLAUDE',
  'CLAUDECODE',
  'GITHUB_ACTIONS',
  'GITHUB_WORKSPACE',
];

describe('init skills and MCP without a terminal', () => {
  let projectRoot: string;

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'intlayer-init-skills-'));
    writeFileSync(
      join(projectRoot, 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' } })
    );
    for (const variable of PLATFORM_ENV_VARIABLES) {
      vi.stubEnv(variable, '');
    }
  });

  afterEach(() => {
    rmSync(projectRoot, { recursive: true, force: true });
    vi.unstubAllEnvs();
    vi.clearAllMocks();
    process.exitCode = 0;
  });

  it('installs the stack skills for the given platform without prompting', async () => {
    const platform = await initSkills(projectRoot, { platform: 'Cursor' });

    expect(platform).toBe('Cursor');
    expect(groupMultiselectMock).not.toHaveBeenCalled();
    expect(installSkillsMock).toHaveBeenCalledWith(
      projectRoot,
      'Cursor',
      expect.arrayContaining(['Usage', 'React'])
    );
  });

  it('uses the detected platform (Claude Code)', async () => {
    vi.stubEnv('CLAUDECODE', '1');

    await initSkills(projectRoot, { skills: ['Usage'] });

    expect(installSkillsMock).toHaveBeenCalledWith(projectRoot, 'Claude', [
      'Usage',
    ]);
  });

  it('detects the platform from its config folder', async () => {
    mkdirSync(join(projectRoot, '.cursor'));

    await initSkills(projectRoot, { skills: ['Usage'] });

    expect(installSkillsMock).toHaveBeenCalledWith(projectRoot, 'Cursor', [
      'Usage',
    ]);
  });

  it('prefers the running tool over a config folder', async () => {
    mkdirSync(join(projectRoot, '.cursor'));
    vi.stubEnv('CLAUDECODE', '1');

    await initMCP(projectRoot);

    expect(installMCPMock).toHaveBeenCalledWith(projectRoot, 'Claude', 'stdio');
  });

  it('fails with the platform list when none is given or detected', async () => {
    await initSkills(projectRoot);

    expect(installSkillsMock).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
    expect(logErrorMock).toHaveBeenCalledWith(
      expect.stringContaining('--platform <platform>')
    );
  });

  it('configures the MCP server over stdio without prompting', async () => {
    await initMCP(projectRoot, { platform: 'Claude' });

    expect(selectMock).not.toHaveBeenCalled();
    expect(installMCPMock).toHaveBeenCalledWith(projectRoot, 'Claude', 'stdio');
  });

  it('keeps the given MCP transport', async () => {
    await initMCP(projectRoot, { platform: 'Cursor', transport: 'sse' });

    expect(installMCPMock).toHaveBeenCalledWith(projectRoot, 'Cursor', 'sse');
  });
});

describe('init skills and MCP in a terminal', () => {
  let projectRoot: string;

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'intlayer-init-skills-'));
    writeFileSync(join(projectRoot, 'package.json'), JSON.stringify({}));
    isInteractiveTerminalMock.mockReturnValue(true);
  });

  afterEach(() => {
    rmSync(projectRoot, { recursive: true, force: true });
    isInteractiveTerminalMock.mockReturnValue(false);
    vi.clearAllMocks();
  });

  it('groups every skill once and preselects skills for the project', async () => {
    writeFileSync(
      join(projectRoot, 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' } })
    );
    groupMultiselectMock.mockResolvedValueOnce(['Usage', 'React']);

    await initSkills(projectRoot, { platform: 'Cursor' });

    const { options, initialValues } = groupMultiselectMock.mock.calls[0][0];
    expect(Object.keys(options)).toEqual([
      'Core',
      'Tooling & migration',
      'Studio',
      'Frameworks & runtimes',
    ]);
    const skills = Object.values(options)
      .flat()
      .map((option) => option.value);
    expect(skills.sort()).toEqual([...SKILLS].sort());
    expect(initialValues).toContain('React');
    expect(initialValues).not.toContain('Vue');
    expect(installSkillsMock).toHaveBeenCalledWith(projectRoot, 'Cursor', [
      'Usage',
      'React',
    ]);
  });

  it('shows readable labels while keeping the original skill identifiers', async () => {
    groupMultiselectMock.mockResolvedValueOnce(['FeatureFlags']);

    await initSkills(projectRoot, { platform: 'Cursor' });

    const { options } = groupMultiselectMock.mock.calls[0][0];
    const labels = Object.values(options)
      .flat()
      .map((option) => option.label);
    expect(labels).toEqual(
      expect.arrayContaining([
        'Feature Flags',
        'A/B Testing',
        'Live Content',
        'Dynamic Dictionaries',
        'Dev Tools',
        'Bundle Optimization',
        'Remote Content',
        'Next.js',
        'CLI',
      ])
    );
    expect(installSkillsMock).toHaveBeenCalledWith(projectRoot, 'Cursor', [
      'FeatureFlags',
    ]);
  });

  it('skips the skills step when no skill is picked', async () => {
    groupMultiselectMock.mockResolvedValueOnce([]);

    const platform = await initSkills(projectRoot);

    expect(platform).toBeUndefined();
    expect(installSkillsMock).not.toHaveBeenCalled();
    expect(outroMock).toHaveBeenCalledWith(
      'Skills skipped. Run `intlayer init skills` to set it up later.'
    );
  });

  it('skips the MCP step from the transport picker', async () => {
    selectMock.mockResolvedValueOnce(SKIP_VALUE);

    await initMCP(projectRoot, { platform: 'Cursor' });

    expect(installMCPMock).not.toHaveBeenCalled();
    expect(outroMock).toHaveBeenCalledWith(
      'MCP server skipped. Run `intlayer init mcp` to set it up later.'
    );
  });
});

describe('parsePlatform', () => {
  it('accepts a platform in any case', () => {
    expect(parsePlatform('claude')).toBe('Claude');
  });

  it('rejects an unknown platform', () => {
    expect(() => parsePlatform('notepad')).toThrow('Invalid --platform value');
  });
});

describe('parseSkills', () => {
  it('accepts space- and comma-separated skills in any case', () => {
    expect(parseSkills(['usage,react', 'CLI'])).toEqual([
      'Usage',
      'React',
      'CLI',
    ]);
  });

  it('rejects an unknown skill', () => {
    expect(() => parseSkills(['Cooking'])).toThrow('Invalid --skills value');
  });
});
