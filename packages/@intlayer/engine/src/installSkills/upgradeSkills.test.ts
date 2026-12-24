import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const DOC_URL = 'https://intlayer.org/doc/concept/cli.md';
const REFERENCE_PATH = 'references/concept_cli.md';

vi.mock('utils:asset', () => ({
  readAsset: (fileName: string) =>
    fileName.includes('LICENCE') ? 'licence' : `${fileName}\n[Doc](${DOC_URL})`,
}));

const { installSkills, upgradeSkills } = await import('./index');

describe('upgradeSkills', () => {
  let projectRoot: string;
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  const write = (relativePath: string, content: string): void => {
    const filePath = join(projectRoot, relativePath);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
  };
  const read = (relativePath: string): string =>
    readFileSync(join(projectRoot, relativePath), 'utf-8');

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'intlayer-upgrade-skills-'));
    fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((async () => new Response('current doc')) as never);
  });

  afterEach(() => {
    fetchSpy.mockRestore();
    rmSync(projectRoot, { recursive: true, force: true });
  });

  it('does nothing, not even a request, without Intlayer skills', async () => {
    write('.claude/skills/my-skill/SKILL.md', 'mine');

    expect(await upgradeSkills(projectRoot)).toEqual({
      installedSkillDirectories: [],
      outdatedSkillDirectories: [],
      failedReferenceUrls: [],
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('leaves freshly installed skills unchanged', async () => {
    await installSkills(projectRoot, 'Claude', ['CLI', 'NextJS']);

    const result = await upgradeSkills(projectRoot);

    expect(result.installedSkillDirectories).toHaveLength(2);
    expect(result.outdatedSkillDirectories).toEqual([]);
  });

  it('upgrades the outdated skills of every platform and workspace only', async () => {
    write('apps/web/package.json', '{}');
    write('.claude/skills/my-skill/SKILL.md', 'mine');
    const outdatedDirectories = [
      '.agents/skills/intlayer-cli',
      '.cursor/skills/intlayer-next-js',
      'apps/web/.claude/skills/intlayer-react',
    ];
    for (const directory of outdatedDirectories) {
      write(`${directory}/SKILL.md`, 'old');
    }

    const result = await upgradeSkills(projectRoot);

    expect(result.outdatedSkillDirectories.sort()).toEqual(
      outdatedDirectories.map((directory) => join(projectRoot, directory))
    );
    for (const directory of outdatedDirectories) {
      expect(read(`${directory}/SKILL.md`)).toContain(`(${REFERENCE_PATH})`);
      expect(read(`${directory}/${REFERENCE_PATH}`)).toBe('current doc');
    }
    expect(read('.claude/skills/my-skill/SKILL.md')).toBe('mine');
    expect(existsSync(join(projectRoot, '.claude/skills/intlayer-cli'))).toBe(
      false
    );
    // The documentation shared by the skills is downloaded once
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('refreshes an outdated reference', async () => {
    await installSkills(projectRoot, 'Claude', ['CLI']);
    const referencePath = `.claude/skills/intlayer-cli/${REFERENCE_PATH}`;
    write(referencePath, 'old doc');

    const result = await upgradeSkills(projectRoot);

    expect(result.outdatedSkillDirectories).toHaveLength(1);
    expect(read(referencePath)).toBe('current doc');
  });

  it('lists the outdated skills without writing them in dry run', async () => {
    write('.claude/skills/intlayer-cli/SKILL.md', 'old');

    const result = await upgradeSkills(projectRoot, { dryRun: true });

    expect(result.outdatedSkillDirectories).toHaveLength(1);
    expect(read('.claude/skills/intlayer-cli/SKILL.md')).toBe('old');
  });

  it('keeps the local references when the documentation is unreachable', async () => {
    await installSkills(projectRoot, 'Claude', ['CLI']);
    fetchSpy.mockImplementation((async () => {
      throw new TypeError('fetch failed');
    }) as never);

    expect(await upgradeSkills(projectRoot)).toMatchObject({
      outdatedSkillDirectories: [],
      failedReferenceUrls: [DOC_URL],
    });
    expect(read('.claude/skills/intlayer-cli/SKILL.md')).toContain(
      REFERENCE_PATH
    );
  });

  it('handles a skill linked from several platforms once', async () => {
    write('.agents/skills/intlayer-cli/SKILL.md', 'old');
    mkdirSync(join(projectRoot, '.claude'));
    symlinkSync(
      join(projectRoot, '.agents/skills'),
      join(projectRoot, '.claude/skills')
    );

    const result = await upgradeSkills(projectRoot);

    expect(result.installedSkillDirectories).toHaveLength(1);
  });
});
